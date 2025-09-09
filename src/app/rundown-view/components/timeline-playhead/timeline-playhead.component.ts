import { Component, HostBinding, Input } from '@angular/core'
import { NgIf } from '@angular/common';
import { TimerPipe } from '../../../shared/pipes/timer/timer.pipe';

@Component({
    selector: 'alba-timeline-playhead',
    templateUrl: './timeline-playhead.component.html',
    styleUrls: ['./timeline-playhead.component.scss'],
    standalone: true,
    imports: [NgIf, TimerPipe],
})
export class TimelinePlayheadComponent {
  @Input()
  public time: number

  @Input()
  public pixelsPerSecond: number

  @Input()
  public timerDurationInMs?: number

  @HostBinding('style.left.px')
  public get left(): number {
    return Math.floor((this.time * this.pixelsPerSecond) / 1000)
  }
}
