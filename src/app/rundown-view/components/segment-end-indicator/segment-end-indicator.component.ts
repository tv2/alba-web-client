import { Component, HostBinding, Input } from '@angular/core'
import { Part } from '../../../core/models/part'
import { TimelineFlagComponent } from '../timeline-flag/timeline-flag.component';

@Component({
    selector: 'alba-segment-end-indicator',
    templateUrl: './segment-end-indicator.component.html',
    styleUrls: ['./segment-end-indicator.component.scss'],
    standalone: true,
    imports: [TimelineFlagComponent],
})
export class SegmentEndIndicatorComponent {
  @Input()
  public lastPartInSegment?: Part

  @HostBinding('class.active')
  public get isLastPartOnAir(): boolean {
    return this.lastPartInSegment?.isOnAir ?? false
  }
  public readonly nextLabel: string = $localize`global.next.label`
  public readonly autoLabel: string = $localize`global.auto.label`
}
