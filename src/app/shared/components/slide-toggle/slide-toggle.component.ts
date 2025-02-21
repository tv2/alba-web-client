import { Component, Input } from '@angular/core'

@Component({
  selector: 'sofie-slide-toggle',
  templateUrl: './slide-toggle.component.html',
  styleUrls: ['./slide-toggle.component.scss'],
})
export class SlideToggleComponent {
  @Input() public isChecked: boolean
}
