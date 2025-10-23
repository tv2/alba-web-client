import { Component, Input } from '@angular/core'

@Component({
  selector: 'alba-text-tooltip',
  templateUrl: './text-tooltip.component.html',
  styleUrls: ['./text-tooltip.component.scss'],
  imports: [],
})
export class TextTooltipComponent {
  @Input() public text?: string
}
