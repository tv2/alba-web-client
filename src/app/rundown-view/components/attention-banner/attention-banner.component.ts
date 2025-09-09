import { ChangeDetectionStrategy, Component, HostBinding, Input } from '@angular/core'
import { Icon, IconSize } from '../../../shared/enums/icon'
import { IconButtonComponent } from '../../../shared/components/icon-button/icon-button.component';
import { NgIf } from '@angular/common';

@Component({
    selector: 'alba-attention-banner',
    templateUrl: './attention-banner.component.html',
    styleUrls: ['./attention-banner.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [IconButtonComponent, NgIf],
})
export class AttentionBannerComponent {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  @Input()
  public label: string

  @Input()
  public description?: string

  @Input()
  @HostBinding('class')
  public size: 'small' | 'medium' = 'medium'
}
