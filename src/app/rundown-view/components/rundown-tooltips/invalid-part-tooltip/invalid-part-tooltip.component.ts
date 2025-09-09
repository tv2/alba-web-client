import { Component, Input } from '@angular/core'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { Invalidity } from '../../../../core/models/invalidity'
import { AttentionBannerComponent } from '../../attention-banner/attention-banner.component';

@Component({
    selector: 'alba-invalid-part-tooltip',
    templateUrl: './invalid-part-tooltip.component.html',
    styleUrls: ['./invalid-part-tooltip.component.scss'],
    standalone: true,
    imports: [AttentionBannerComponent],
})
export class InvalidPartTooltipComponent {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  @Input() public invalidity: Invalidity
}
