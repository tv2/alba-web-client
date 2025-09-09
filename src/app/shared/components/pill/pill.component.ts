import { Component, HostBinding, Input, OnChanges, SimpleChanges } from '@angular/core'
import { Icon, IconSize } from '../../enums/icon'
import { IconService } from '../../../core/abstractions/icon.service'
import { IconProp, SizeProp } from '@fortawesome/fontawesome-svg-core'
import { Color } from '../../enums/color'
import { TooltipDirective } from '../../directives/tooltip.directive';
import { NgIf } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TextTooltipComponent } from '../text-tooltip/text-tooltip.component';

@Component({
    selector: 'alba-pill',
    templateUrl: './pill.component.html',
    styleUrls: ['./pill.component.scss'],
    standalone: true,
    imports: [
        TooltipDirective,
        NgIf,
        FontAwesomeModule,
        TextTooltipComponent,
    ],
})
export class PillComponent implements OnChanges {
  @Input() @HostBinding('style.color') public textColor: Color = Color.WHITE
  @Input() @HostBinding('style.background-color') public color: Color = Color.UNKNOWN

  @Input() public text: string = ''
  @Input() public tooltip: string = ''

  @Input() public icon?: Icon
  @Input() public iconSize?: IconSize

  public iconProp: IconProp
  public iconSizeProp: SizeProp

  constructor(private readonly iconService: IconService) {}

  private updateIcon(): void {
    if (!this.icon) {
      return
    }
    this.iconProp = this.iconService.getIconProperty(this.icon)
    this.iconSizeProp = this.iconSize ? this.iconSize : IconSize.M
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if ('icon' in changes || 'iconSize' in changes) {
      this.updateIcon()
    }
  }
}
