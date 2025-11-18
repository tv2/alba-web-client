import { Component, OnDestroy, OnInit } from '@angular/core'
import { RundownService } from '../../../../core/abstractions/rundown.service'
import { Rundown } from '../../../../core/models/rundown'
import { RundownEventObserver } from '../../../../core/services/rundown-event-observer.service'
import { RundownActivatedEvent } from '../../../../core/models/rundown-event'
import { RundownStateService } from '../../../../core/services/rundown-state.service'
import { EventSubscription } from '../../../../event-system/abstractions/event-observer.service'
import { Logger } from '../../../../core/abstractions/logger.service'
import { ActionPanelsComponent } from '../../../../producer-shelf/components/action-panels/action-panels.component'
import { StaticActionsComponent } from '../../../../producer-shelf/components/static-buttons/static-actions.component'
import { ShelfConfiguration } from '../../../../shared/models/shelf-configuration'
import { ConfigurationService } from '../../../../shared/services/configuration.service'
import { ConfigurationEventObserver } from '../../../../core/services/configuration-event-observer'

@Component({
  selector: 'alba-rundown-actions',
  templateUrl: './rundown-actions.component.html',
  styleUrls: ['./rundown-actions.component.scss'],
  imports: [ActionPanelsComponent, StaticActionsComponent],
})
export class RundownActionsComponent implements OnInit, OnDestroy {
  public rundown?: Rundown
  public shelfConfiguration?: ShelfConfiguration

  private rundownSubscription?: EventSubscription
  private shelfConfigurationEventSubscription?: EventSubscription

  private readonly logger: Logger

  constructor(
    private readonly rundownService: RundownService,
    private readonly rundownEventObserver: RundownEventObserver,
    private readonly rundownStateService: RundownStateService,
    private readonly configurationService: ConfigurationService,
    private readonly configurationEventObserver: ConfigurationEventObserver,
    logger: Logger
  ) {
    this.logger = logger.tag('StandaloneActionShelf')
  }

  public ngOnInit(): void {
    this.rundownService.getActiveRundown().subscribe(basicRundown => {
      if (!basicRundown) {
        return
      }
      this.fetchRundown(basicRundown.id)
    })

    this.rundownEventObserver.subscribeToRundownActivation((event: RundownActivatedEvent) => this.fetchRundown(event.rundownId))
    this.rundownEventObserver.subscribeToRundownDeactivation(() => {
      this.rundown = undefined
      this.rundownSubscription?.unsubscribe()
    })

    this.subscribeToShelfConfiguration()
  }

  private fetchRundown(rundownId: string): void {
    this.rundownSubscription?.unsubscribe()
    this.rundownStateService
      .subscribeToRundown(rundownId)
      .then(rundownObservable => (this.rundownSubscription = rundownObservable.subscribe(rundown => (this.rundown = rundown))))
      .catch(error => this.logger.data(error).error(`Failed subscribing to rundown with id '${rundownId}'`))
  }

  private subscribeToShelfConfiguration(): void {
    this.configurationService.getShelfConfiguration().subscribe(shelfConfiguration => (this.shelfConfiguration = shelfConfiguration))
    this.shelfConfigurationEventSubscription = this.configurationEventObserver.subscribeToShelfUpdated(event => (this.shelfConfiguration = event.shelfConfiguration))
  }

  public ngOnDestroy(): void {
    this.rundownSubscription?.unsubscribe()
    this.shelfConfigurationEventSubscription?.unsubscribe()
  }
}
