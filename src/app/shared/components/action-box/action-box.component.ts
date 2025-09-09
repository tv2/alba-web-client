import { Component, Input } from '@angular/core'
import { Tv2Action } from '../../models/tv2-action'
import { NgClass } from '@angular/common';
import { PlayoutContentColorClassPipe } from '../../pipes/playout-content-color-class.pipe';

@Component({
    selector: 'alba-action-box',
    templateUrl: './action-box.component.html',
    styleUrls: ['./action-box.component.scss'],
    standalone: true,
    imports: [NgClass, PlayoutContentColorClassPipe],
})
export class ActionBoxComponent {
  @Input() public action: Tv2Action
  @Input() public highlight: boolean
}
