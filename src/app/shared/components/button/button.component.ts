import { ChangeDetectionStrategy, Component, Input } from '@angular/core'
import { TooltipDirective } from '../../directives/tooltip.directive';
import { NgClass } from '@angular/common';
import { TextTooltipComponent } from '../text-tooltip/text-tooltip.component';

@Component({
    selector: 'alba-button',
    templateUrl: './button.component.html',
    styleUrls: ['./button.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [
        TooltipDirective,
        NgClass,
        TextTooltipComponent,
    ],
})
export class ButtonComponent {
  @Input() public isDisabled: boolean = false
  @Input() public tooltip?: string
  @Input() public type: 'STANDARD' | 'PRIMARY' | 'WARNING' | 'DANGER' | 'DARK' = 'STANDARD'
}
