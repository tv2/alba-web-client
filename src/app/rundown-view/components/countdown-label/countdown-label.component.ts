import { ChangeDetectionStrategy, Component, HostListener, Input } from '@angular/core'
import { NgIf, DatePipe } from '@angular/common';
import { TimerPipe } from '../../../shared/pipes/timer/timer.pipe';

@Component({
    selector: 'alba-countdown-label',
    templateUrl: './countdown-label.component.html',
    styleUrls: ['./countdown-label.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [
        NgIf,
        DatePipe,
        TimerPipe,
    ],
})
export class CountdownLabelComponent {
  @Input()
  public durationInMs: number

  @Input()
  public currentEpochTime: number

  @HostListener('click', ['$event'])
  public toggleDisplayMode(): void {
    this.showTimestamp = !this.showTimestamp
  }

  public showTimestamp: boolean = false
}
