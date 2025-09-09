import { Component, OnDestroy, OnInit } from '@angular/core'
import { RundownService } from '../../../core/abstractions/rundown.service'
import { Rundown } from '../../../core/models/rundown'
import { RundownEventObserver } from '../../../core/services/rundown-event-observer.service'
import { RundownActivatedEvent } from '../../../core/models/rundown-event'
import { RundownStateService } from '../../../core/services/rundown-state.service'
import { EventSubscription } from '../../../event-system/abstractions/event-observer.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { NgIf } from '@angular/common';
import { ActionPanelsComponent } from '../../../producer-shelf/components/action-panels/action-panels.component';
import { StaticActionsComponent } from '../../../producer-shelf/components/static-buttons/static-actions.component';

@Component({
    selector: 'alba-standalone-action-shelf',
    templateUrl: './standalone-action-shelf.component.html',
    styleUrls: ['./standalone-action-shelf.component.scss'],
    standalone: true,
    imports: [
        NgIf,
        ActionPanelsComponent,
        StaticActionsComponent,
    ],
})
export class StandaloneActionShelfComponent implements OnInit, OnDestroy {
  public rundown?: Rundown

  private rundownSubscription?: EventSubscription
  private readonly logger: Logger

  constructor(
    private readonly rundownService: RundownService,
    private readonly rundownEventObserver: RundownEventObserver,
    private readonly rundownStateService: RundownStateService,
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
  }

  private fetchRundown(rundownId: string): void {
    this.rundownSubscription?.unsubscribe()
    this.rundownStateService
      .subscribeToRundown(rundownId)
      .then(rundownObservable => (this.rundownSubscription = rundownObservable.subscribe(rundown => (this.rundown = rundown))))
      .catch(error => this.logger.data(error).error(`Failed subscribing to rundown with id '${rundownId}'`))
  }

  public ngOnDestroy(): void {
    this.rundownSubscription?.unsubscribe()
  }
}
