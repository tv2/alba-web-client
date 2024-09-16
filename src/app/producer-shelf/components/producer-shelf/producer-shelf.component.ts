import { Component, Input, OnDestroy, OnInit } from '@angular/core'
import { KeyBinding } from '../../../keyboard/value-objects/key-binding'
import { Rundown } from '../../../core/models/rundown'
import { ActionStateService } from '../../../shared/services/action-state.service'
import { Action } from '../../../shared/models/action'
import { EventSubscription } from '../../../event-system/abstractions/event-observer.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { Tv2Action } from '../../../shared/models/tv2-action'
import { Tv2ActionParser } from '../../../shared/abstractions/tv2-action-parser.service'
import { ActionService } from '../../../shared/abstractions/action.service'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { ShelfConfiguration } from '../../../shared/models/shelf-configuration'
import { ConfigurationEventObserver } from '../../../core/services/configuration-event-observer'
import { ShelfConfigurationUpdatedEvent } from '../../../core/models/configuration-event'
import { RundownEventObserver } from 'src/app/core/services/rundown-event-observer.service'
import { Segment } from 'src/app/core/models/segment'
import { RundownMode } from '../../../core/enums/rundown-mode'
import { ActionRankService } from '../../../shared/services/action-rank.service'

interface ActionPanel {
  name: string
  actions: Tv2Action[]
}

@Component({
  selector: 'sofie-producer-shelf',
  templateUrl: './producer-shelf.component.html',
  styleUrls: ['./producer-shelf.component.scss'],
})
export class ProducerShelfComponent implements OnInit, OnDestroy {
  @Input()
  public keyBindings: KeyBinding[]

  @Input()
  public keystrokes: string[]

  @Input()
  public rundown: Rundown

  public resolvedActionPanels: ActionPanel[] = []

  public staticButtonActions: Tv2Action[] = []

  protected actionRankForOnAirPart?: number

  private shelfConfiguration?: ShelfConfiguration
  private actions: Tv2Action[] = []

  private actionsSubscription?: EventSubscription
  private configurationEventSubscription?: EventSubscription
  private rundownEvenSubscriptions: EventSubscription[] = []

  private readonly logger: Logger

  constructor(
    private readonly actionStateService: ActionStateService,
    private readonly tv2ActionParser: Tv2ActionParser,
    private readonly actionService: ActionService,
    private readonly configurationService: ConfigurationService,
    private readonly configurationEventObserver: ConfigurationEventObserver,
    private readonly rundownEventObserver: RundownEventObserver,
    private readonly actionRankService: ActionRankService,
    logger: Logger
  ) {
    this.logger = logger.tag('ProducerShelfComponent')
  }

  public ngOnInit(): void {
    this.actionStateService
      .subscribeToRundownActions(this.rundown.id)
      .then(actionsObservable => actionsObservable.subscribe(this.onActionsChanged.bind(this)))
      .then(actionsSubscription => (this.actionsSubscription = actionsSubscription))
      .catch(error => this.logger.data(error).error('Failed subscribing to actions.'))

    this.rundownEvenSubscriptions = [
      this.rundownEventObserver.subscribeToRundownTake(event => this.updateActionRankForOnAirPart(event.segmentId, event.partId)),
      this.rundownEventObserver.subscribeToRundownActivation(() => (this.actionRankForOnAirPart = 0)),
      this.rundownEventObserver.subscribeToRundownDeactivation(() => (this.actionRankForOnAirPart = undefined)),
      this.rundownEventObserver.subscribeToRundownReset(() => (this.actionRankForOnAirPart = 0)),
    ]
    this.updateActionRankForOnAirPartFromRundownState()

    this.configurationService.getShelfConfiguration().subscribe(shelfConfiguration => {
      this.shelfConfiguration = shelfConfiguration
      this.updateActionPanels()
    })

    this.configurationEventSubscription = this.configurationEventObserver.subscribeToShelfUpdated((event: ShelfConfigurationUpdatedEvent) => {
      this.shelfConfiguration = event.shelfConfiguration
      this.updateActionPanels()
    })
  }

  private updateActionRankForOnAirPart(segmentId: string, partId: string): void {
    if (this.rundown.mode === RundownMode.INACTIVE) {
      this.actionRankForOnAirPart = undefined
      return
    }

    const segment: Segment | undefined = this.rundown.segments.find(segment => segment.id === segmentId)
    if (!segment) {
      this.actionRankForOnAirPart = undefined
      return
    }

    this.actionRankForOnAirPart = this.actionRankService.getActionRankForPart(segment, partId)
  }

  private updateActionPanels(): void {
    if (!this.shelfConfiguration) {
      return
    }
    this.resolvedActionPanels = this.shelfConfiguration.actionPanelConfigurations
      .sort((a, b) => a.rank - b.rank)
      .map(actionPanel => {
        return {
          name: actionPanel.name,
          actions: this.actions.filter(action => !!action.rundownId && actionPanel.actionFilter.includes(action.metadata.contentType)).sort((a, b) => a.rank - b.rank),
        }
      })
    this.updateStaticButtonActions()
  }

  private onActionsChanged(actions: Action[]): void {
    this.actions = this.getValidTv2Actions(actions)
    this.updateActionPanels()
    this.updateStaticButtonActions()
    this.updateActionRankForOnAirPartFromRundownState()
  }

  private updateActionRankForOnAirPartFromRundownState(): void {
    const onAirSegment: Segment | undefined = this.rundown.segments.find(segment => segment.isOnAir)
    if (!onAirSegment) {
      const hasNextSegment: boolean = this.rundown.segments.some(segment => segment.isNext)
      this.actionRankForOnAirPart = hasNextSegment ? 0 : undefined
      return
    }
    const onAirPartId: string | undefined = onAirSegment.parts.find(part => part.isOnAir)?.id
    if (!onAirPartId) {
      this.actionRankForOnAirPart = undefined
      return
    }
    this.updateActionRankForOnAirPart(onAirSegment.id, onAirPartId)
  }

  private updateStaticButtonActions(): void {
    this.staticButtonActions = this.actions.filter(action => this.shelfConfiguration?.staticActionIds.includes(action.id))
  }

  private getValidTv2Actions(actions: Action[]): Tv2Action[] {
    return actions.reduce((tv2Actions: Tv2Action[], action: Action) => {
      try {
        return [...tv2Actions, this.tv2ActionParser.parseTv2Action(action)]
      } catch (error) {
        this.logger.data({ error, action }).warn('Received invalid Tv2Action')
      }
      return tv2Actions
    }, [] as Tv2Action[])
  }

  public executeAction(action: Tv2Action): void {
    this.actionService.executeAction(action.id, this.rundown.id).subscribe()
  }

  public ngOnDestroy(): void {
    this.actionsSubscription?.unsubscribe()
    this.configurationEventSubscription?.unsubscribe()
    this.rundownEvenSubscriptions.forEach(subscription => subscription.unsubscribe())
  }
}
