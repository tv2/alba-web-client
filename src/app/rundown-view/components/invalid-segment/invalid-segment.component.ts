import { Component, Input } from '@angular/core'
import { Segment } from '../../../core/models/segment'
import { Icon, IconSize } from '../../../shared/enums/icon'
import { AttentionBannerComponent } from '../attention-banner/attention-banner.component';

@Component({
    selector: 'alba-invalid-segment',
    templateUrl: './invalid-segment.component.html',
    styleUrls: ['invalid-segment.component.scss'],
    standalone: true,
    imports: [AttentionBannerComponent],
})
export class InvalidSegmentComponent {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  @Input()
  public segment: Segment
}
