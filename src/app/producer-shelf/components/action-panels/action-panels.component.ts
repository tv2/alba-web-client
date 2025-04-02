import { Component, Input, OnChanges, OnDestroy, OnInit, SimpleChange, SimpleChanges } from '@angular/core'
import { Rundown } from '../../../core/models/rundown'
import { Tv2Binding, Tv2BindingType } from '../../../shared/models/tv2-action'
import { Logger } from '../../../core/abstractions/logger.service'
import { EventSubscription } from '../../../event-system/abstractions/event-observer.service'
import { ActionStateService } from '../../../shared/services/action-state.service'
import { Action } from '../../../shared/models/action'
import { ShelfConfigurationUpdatedEvent } from '../../../core/models/configuration-event'
import { Tv2Piece } from '../../../core/models/tv2-piece'
import { ShelfActionPanelConfiguration, ShelfConfiguration } from '../../../shared/models/shelf-configuration'
import { Tv2ActionParser } from '../../../shared/abstractions/tv2-action-parser.service'
import { ActionService } from '../../../shared/abstractions/action.service'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { ConfigurationEventObserver } from '../../../core/services/configuration-event-observer'
import { RundownEventObserver } from '../../../core/services/rundown-event-observer.service'
import { RundownService } from '../../../core/abstractions/rundown.service'
import { ActionRankService } from '../../../shared/services/action-rank.service'
import { PieceEntityService } from '../../../core/services/models/piece-entity.service'
import { TimeService } from '../../../core/abstractions/time-service'
import { Part } from '../../../core/models/part'
import { Segment } from '../../../core/models/segment'
import { RundownMode } from '../../../core/enums/rundown-mode'

interface ActionPanel {
  name: string
  actions: Tv2Binding[]
}

const CHECK_ON_AIR_PIECES_INTERVAL_IN_MS: number = 200

@Component({
  selector: 'sofie-action-panels',
  templateUrl: './action-panels.component.html',
  styleUrls: ['./action-panels.component.scss'],
})
export class ActionPanelsComponent implements OnInit, OnChanges, OnDestroy {
  @Input() public rundown: Rundown

  public resolvedActionPanels: ActionPanel[] = []

  protected actionToPieceRelations: Record<string, Tv2Piece> = {}
  protected actionIdsWithPiecesOnAir: string[] = []
  protected actionRankForOnAirPart?: number

  private shelfConfiguration?: ShelfConfiguration
  private actions: Tv2Binding[] = []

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
    private readonly rundownService: RundownService,
    private readonly actionRankService: ActionRankService,
    private readonly pieceEntityService: PieceEntityService,
    private readonly timeService: TimeService,
    logger: Logger
  ) {
    this.logger = logger.tag('ActionPanelsComponent')
  }

  public ngOnInit(): void {
    this.subscribeToRundownActions()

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

    setInterval(() => this.updateActionPieceRelations(), CHECK_ON_AIR_PIECES_INTERVAL_IN_MS)
  }

  private subscribeToRundownActions(): void {
    this.actionsSubscription?.unsubscribe()
    this.actionStateService
      .subscribeToRundownActions(this.rundown.id)
      .then(actionsObservable => actionsObservable.subscribe(actions => this.onActionsChanged(actions)))
      .then(actionsSubscription => (this.actionsSubscription = actionsSubscription))
      .catch(error => this.logger.data(error).error('Failed subscribing to actions'))
  }

  private updateActionPieceRelations(): void {
    const onAirPart: Part | undefined = this.rundown.segments.find(segment => segment.isOnAir)?.parts.find(part => part.isOnAir)
    const now: number = this.timeService.getTime()
    const pieces: readonly Tv2Piece[] = this.rundown.infinitePieces.concat(onAirPart?.pieces ?? []) as unknown as Tv2Piece[]
    const onAirPieces: readonly Tv2Piece[] = pieces.filter(piece => this.pieceEntityService.isOnAir(piece, now))
    const actionToPieceRelations: Record<string, Tv2Piece> = this.getActionToPieceRelations(onAirPieces)

    if (!this.doActionToPieceRelationsRecordsDiffer(this.actionToPieceRelations, actionToPieceRelations)) {
      return
    }

    this.actionToPieceRelations = actionToPieceRelations
    this.actionIdsWithPiecesOnAir = Object.keys(this.actionToPieceRelations)
  }

  private getActionToPieceRelations(pieces: readonly Tv2Piece[]): Record<string, Tv2Piece> {
    return pieces.reduce((actionIdsWithPiecesOnAir, piece) => {
      const actionId: string | undefined = piece.createdFromActionId
      return actionId ? { ...actionIdsWithPiecesOnAir, [actionId]: piece } : actionIdsWithPiecesOnAir
    }, {})
  }

  private doActionToPieceRelationsRecordsDiffer(relationsA: Record<string, Tv2Piece>, relationsB: Record<string, Tv2Piece>): boolean {
    const keysA: ReadonlySet<string> = new Set(Object.keys(relationsA))
    const keysB: readonly string[] = Object.keys(relationsB)
    if (keysA.size !== keysB.length || !keysB.every(key => keysA.has(key))) {
      return true
    }
    return keysB.some(key => relationsB[key].id !== relationsA[key].id)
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
    if (!this.shelfConfiguration || !this.rundown) {
      return
    }
    this.resolvedActionPanels = this.shelfConfiguration.actionPanelConfigurations
      .sort((a, b) => a.rank - b.rank)
      .map(actionPanel => {
        return {
          name: actionPanel.name,
          actions: this.sortTv2BindingsByRank(actionPanel)
        }
      })
  }

  private sortTv2BindingsByRank(actionPanel: ShelfActionPanelConfiguration): Tv2Binding[] {
    return this.actions.filter(action => {
      if (action.bindingType !== Tv2BindingType.ACTION_BINDING) {
        return false
      }
      return !!action.rundownId && actionPanel.actionFilter.includes(action.metadata.contentType)})
      .sort((a, b) => {
        if (a.bindingType !== Tv2BindingType.ACTION_BINDING || b.bindingType !== Tv2BindingType.ACTION_BINDING) {
          return 0
        }
        return a.rank - b.rank
    })
  }

  private onActionsChanged(actions: Action[]): void {
    this.actions = this.getValidTv2Actions(actions)
    this.updateActionPanels()
    this.updateActionRankForOnAirPartFromRundownState()
    this.updateActionPieceRelations()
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

  private getValidTv2Actions(actions: Action[]): Tv2Binding[] {
    return actions.reduce((tv2Actions: Tv2Binding[], action: Action) => {
      try {
        return [...tv2Actions, this.tv2ActionParser.parseTv2Action(action)]
      } catch (error) {
        this.logger.data({ error, action }).warn('Received invalid Tv2Action')
      }
      return tv2Actions
    }, [] as Tv2Binding[])
  }

  public executeOrStopActionBasedOnPiecesOnAir(action: Tv2Binding): void {
    const onAirPieceForAction: Tv2Piece | undefined = this.actionToPieceRelations[action.id]
    if (onAirPieceForAction) {
      this.rundownService.stopPiece(onAirPieceForAction.rundownId, onAirPieceForAction.id).subscribe()
      return
    }
    this.executeAction(action)
  }

  public executeAction(action: Tv2Binding): void {
    this.actionService.executeAction(action.id, this.rundown.id).subscribe()
  }

  public ngOnChanges(changes: SimpleChanges): void {
    const rundownChange: SimpleChange | undefined = changes['rundown']
    if (!rundownChange) {
      return
    }

    const previousRundown: Rundown | undefined = rundownChange.previousValue
    const currentRundown: Rundown | undefined = rundownChange.currentValue

    if (previousRundown?.id !== currentRundown?.id && currentRundown) {
      this.subscribeToRundownActions()
    }

    const previousOnAirPart: Part | undefined = previousRundown?.segments.find(segment => segment.isOnAir)?.parts.find(part => part.isOnAir)
    const currentOnAirPart: Part | undefined = currentRundown?.segments.find(segment => segment.isOnAir)?.parts.find(part => part.isOnAir)

    if (previousOnAirPart === currentOnAirPart) {
      return
    }

    this.updateActionPieceRelations()
  }

  public ngOnDestroy(): void {
    this.actionsSubscription?.unsubscribe()
    this.configurationEventSubscription?.unsubscribe()
    this.rundownEvenSubscriptions.forEach(subscription => subscription.unsubscribe())
  }
}
