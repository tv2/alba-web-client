import { Component, Input } from '@angular/core'
import { NgIf } from '@angular/common';

@Component({
    selector: 'alba-text-tooltip',
    templateUrl: './text-tooltip.component.html',
    styleUrls: ['./text-tooltip.component.scss'],
    standalone: true,
    imports: [NgIf],
})
export class TextTooltipComponent {
  @Input() public text?: string
}
