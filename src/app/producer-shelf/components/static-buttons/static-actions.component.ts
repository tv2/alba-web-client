import { Component, Input, OnDestroy, OnInit } from '@angular/core'
import { Tv2Action } from '../../../shared/models/tv2-action'
import { Rundown } from '../../../core/models/rundown'
import { ActionService } from '../../../shared/abstractions/action.service'
import { Action } from '../../../shared/models/action'
import { ActionStateService } from '../../../shared/services/action-state.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { ShelfConfiguration } from '../../../shared/models/shelf-configuration'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { ConfigurationEventObserver } from '../../../core/services/configuration-event-observer'
import { ShelfConfigurationUpdatedEvent } from '../../../core/models/configuration-event'
import { EventSubscription } from '../../../event-system/abstractions/event-observer.service'
import { Tv2ActionParser } from '../../../shared/abstractions/tv2-action-parser.service'
import { SubscriptionLike } from 'rxjs'

@Component({
  selector: 'sofie-static-actions',
  templateUrl: './static-actions.component.html',
  styleUrls: ['./static-actions.component.scss'],
})
export class StaticActionsComponent implements OnInit, OnDestroy {
  @Input()
  public rundown: Rundown

  @Input()
  public centerActions: boolean = false

  public staticActions: Tv2Action[] = []

  private shelfConfiguration?: ShelfConfiguration
  private actions: Tv2Action[] = []

  private actionsSubscription?: EventSubscription
  private systemActionSubscription?: SubscriptionLike
  private configurationEventSubscription?: EventSubscription

  private readonly logger: Logger

  constructor(
    private readonly actionService: ActionService,
    private readonly actionStateService: ActionStateService,
    private readonly tv2ActionParser: Tv2ActionParser,
    private readonly configurationService: ConfigurationService,
    private readonly configurationEventObserver: ConfigurationEventObserver,
    logger: Logger
  ) {
    this.logger = logger.tag('StaticButtonsComponent')
  }

  public ngOnInit(): void {
    this.actionStateService
      .subscribeToRundownActions(this.rundown.id)
      .then(actionsObservable => actionsObservable.subscribe(actions => this.onActionsChanged(actions)))
      .then(actionsSubscription => (this.actionsSubscription = actionsSubscription))
      .catch(error => this.logger.data(error).error('Failed subscribing to actions'))

    this.actionStateService
      .subscribeToSystemActions()
      .then(observable => observable.subscribe(systemActions => this.onActionsChanged(systemActions)))
      .then(subscription => (this.systemActionSubscription = subscription))
      .catch(error => this.logger.data(error).error('Error while listening to Action events'))

    this.configurationService.getShelfConfiguration().subscribe(shelfConfiguration => {
      this.shelfConfiguration = shelfConfiguration
      this.updateStaticActions()
    })

    this.configurationEventSubscription = this.configurationEventObserver.subscribeToShelfUpdated((event: ShelfConfigurationUpdatedEvent) => {
      this.shelfConfiguration = event.shelfConfiguration
      this.updateStaticActions()
    })
  }

  private onActionsChanged(actions: Action[]): void {
    this.actions = this.getValidTv2Actions(actions)
    this.updateStaticActions()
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

  private updateStaticActions(): void {
    this.staticActions = this.actions.filter(action => this.shelfConfiguration?.staticActionIds.includes(action.id))
  }

  public executeAction(action: Tv2Action): void {
    this.actionService.executeAction(action.id, this.rundown.id).subscribe()
  }

  public ngOnDestroy(): void {
    this.actionsSubscription?.unsubscribe()
    this.systemActionSubscription?.unsubscribe()
    this.configurationEventSubscription?.unsubscribe()
  }
}
