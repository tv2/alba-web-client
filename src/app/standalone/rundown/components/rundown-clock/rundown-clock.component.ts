import { Component, OnDestroy, OnInit } from '@angular/core'
import { RundownStateService } from '../../../../core/services/rundown-state.service'
import { RundownActivatedEvent } from '../../../../core/models/rundown-event'
import { RundownService } from '../../../../core/abstractions/rundown.service'
import { RundownEventObserver } from '../../../../core/services/rundown-event-observer.service'
import { Rundown } from '../../../../core/models/rundown'
import { Subscription } from 'rxjs'
import { Logger } from '../../../../core/abstractions/logger.service'
import { OnAirRundownClockComponent } from '../on-air-rundown-clock/on-air-rundown-clock.component'
import { OffAirRundownClockComponent } from '../off-air-rundown-clock/off-air-rundown-clock.component'

declare global {
  interface Window {
    update(): void
    play(): void
    next(): void
    stop(): void
    remove(): void
  }
}

@Component({
  templateUrl: './rundown-clock.component.html',
  styleUrls: ['./rundown-clock.component.scss'],
  imports: [OnAirRundownClockComponent, OffAirRundownClockComponent],
})
export class RundownClockComponent implements OnInit, OnDestroy {
  protected onAirRundown?: Rundown
  protected rundownSubscription?: Subscription
  private readonly logger: Logger

  constructor(
    private readonly rundownService: RundownService,
    private readonly rundownEventObserver: RundownEventObserver,
    private readonly rundownStateService: RundownStateService,
    logger: Logger
  ) {
    this.logger = logger.tag('RundownClockComponent')

    function noop(): void {
      return
    }
    window.update = noop
    window.play = noop
    window.next = noop
    window.stop = noop
    window.remove = noop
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
      this.onAirRundown = undefined
      this.rundownSubscription?.unsubscribe()
    })
  }

  private fetchRundown(rundownId: string): void {
    this.rundownSubscription?.unsubscribe()
    this.rundownStateService
      .subscribeToRundown(rundownId)
      .then(rundownObservable => (this.rundownSubscription = rundownObservable.subscribe(rundown => (this.onAirRundown = rundown))))
      .catch(error => this.logger.data(error).error(`Failed subscribing to rundown with id '${rundownId}'.`))
  }

  public ngOnDestroy(): void {
    this.rundownSubscription?.unsubscribe()
  }
}
