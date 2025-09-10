import { Component, Input } from '@angular/core'
import { MatSlideToggle } from '@angular/material/slide-toggle';

@Component({
    selector: 'alba-slide-toggle',
    templateUrl: './slide-toggle.component.html',
    styleUrls: ['./slide-toggle.component.scss'],
    imports: [MatSlideToggle]
})
export class SlideToggleComponent {
  @Input() public isChecked: boolean
}
