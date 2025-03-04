import { Component, OnInit } from '@angular/core'
import { Paths } from '../../../app-routing.module'
import { RundownService } from '../../../core/abstractions/rundown.service'
import { Rundown } from '../../../core/models/rundown'
import { RundownEventObserver } from '../../../core/services/rundown-event-observer.service'
import { RundownActivatedEvent } from '../../../core/models/rundown-event'

@Component({
  selector: 'sofie-standalone-action-shelf',
  templateUrl: './standalone-action-shelf.component.html',
  styleUrls: ['./standalone-action-shelf.component.scss'],
})
export class StandaloneActionShelfComponent implements OnInit {
  protected readonly Paths = Paths

  public rundown?: Rundown

  constructor(
    private readonly rundownService: RundownService,
    private readonly rundownEventObserver: RundownEventObserver
  ) {}

  public ngOnInit(): void {
    this.rundownService.getActiveRundown().subscribe(basicRundown => {
      if (!basicRundown) {
        return
      }
      this.fetchRundown(basicRundown.id)
    })

    this.rundownEventObserver.subscribeToRundownActivation((event: RundownActivatedEvent) => this.fetchRundown(event.rundownId))
    this.rundownEventObserver.subscribeToRundownDeactivation(() => (this.rundown = undefined))
  }

  private fetchRundown(rundownId: string): void {
    this.rundownService.get(rundownId).subscribe(rundown => {
      this.rundown = rundown
    })
  }
}
