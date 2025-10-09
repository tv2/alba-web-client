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
import { Tv2ActionPanelComponent } from '../tv2-action-panel/tv2-action-panel.component'

@Component({
  selector: 'alba-static-actions',
  templateUrl: './static-actions.component.html',
  styleUrls: ['./static-actions.component.scss'],
  imports: [Tv2ActionPanelComponent],
})
export class StaticActionsComponent implements OnInit, OnDestroy {
  @Input()
  public rundown: Rundown

  @Input()
  public centerActions: boolean = false

  public staticActions: Tv2Action[] = []

  private shelfConfiguration?: ShelfConfiguration
  private actions: Tv2Action[] = []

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
      .subscribeToSystemActions()
      .then(observable =>
        observable.subscribe(systemActions => {
          this.actions = this.getValidTv2Actions(systemActions)
          this.updateStaticActions()
        })
      )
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
    if (!this.shelfConfiguration) {
      this.staticActions = []
      return
    }

    this.staticActions = this.shelfConfiguration.staticActionIds.reduce((staticActions, staticActionId) => {
      const staticAction: Tv2Action | undefined = this.actions.find(action => action.id == staticActionId)
      return staticAction ? [...staticActions, staticAction] : staticActions
    }, [] as Tv2Action[])
  }

  public executeAction(action: Tv2Action): void {
    this.actionService.executeAction(action.id, this.rundown.id).subscribe()
  }

  public ngOnDestroy(): void {
    this.systemActionSubscription?.unsubscribe()
    this.configurationEventSubscription?.unsubscribe()
  }
}
