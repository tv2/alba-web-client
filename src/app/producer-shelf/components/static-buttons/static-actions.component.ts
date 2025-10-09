import { Component, Input, OnDestroy, OnInit } from '@angular/core'
import { Tv2Action } from '../../../shared/models/tv2-action'
import { Rundown } from '../../../core/models/rundown'
import { ActionService } from '../../../shared/abstractions/action.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { ShelfConfiguration } from '../../../shared/models/shelf-configuration'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { ConfigurationEventObserver } from '../../../core/services/configuration-event-observer'
import { ShelfConfigurationUpdatedEvent } from '../../../core/models/configuration-event'
import { EventSubscription } from '../../../event-system/abstractions/event-observer.service'
import { Tv2ActionPanelComponent } from '../tv2-action-panel/tv2-action-panel.component'
import { StaticAction } from '../../../shared/models/static-action'
import { SubscriptionLike } from 'rxjs'
import { ActionStateService } from '../../../shared/services/action-state.service'

@Component({
  selector: 'alba-static-actions',
  templateUrl: './static-actions.component.html',
  styleUrls: ['./static-actions.component.scss'],
  imports: [Tv2ActionPanelComponent],
})
export class StaticActionsComponent implements OnInit, OnDestroy {
  @Input() public rundown: Rundown
  @Input() public centerActions: boolean = false

  public staticActions: StaticAction[] = []
  public orderedStaticActions: Tv2Action[] = []

  private shelfConfiguration?: ShelfConfiguration

  private systemActionSubscription?: SubscriptionLike
  private configurationEventSubscription?: EventSubscription
  private readonly logger: Logger

  constructor(
    private readonly actionService: ActionService,
    private readonly actionStateService: ActionStateService,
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
        observable.subscribe(() => {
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

  private updateStaticActions(): void {
    if (!this.shelfConfiguration?.staticActions) {
      return
    }
    this.staticActions = this.shelfConfiguration.staticActions
    this.orderedStaticActions = this.staticActions.sort((a, b) => a.rank - b.rank).flatMap(staticAction => staticAction.action)
  }

  public executeAction(action: Tv2Action): void {
    this.actionService.executeAction(action.id, this.rundown.id).subscribe()
  }

  public ngOnDestroy(): void {
    this.systemActionSubscription?.unsubscribe()
    this.configurationEventSubscription?.unsubscribe()
  }
}
