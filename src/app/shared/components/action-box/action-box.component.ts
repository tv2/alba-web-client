import { Component, Input } from '@angular/core'
import { Tv2ActionContentType, Tv2Binding, Tv2BindingType } from '../../models/tv2-action'

@Component({
  selector: 'sofie-action-box',
  templateUrl: './action-box.component.html',
  styleUrls: ['./action-box.component.scss'],
})
export class ActionBoxComponent {
  @Input() public action: Tv2Binding
  @Input() public highlight: boolean

  public getActionContentType(): Tv2ActionContentType {
    if (this.action.bindingType !== Tv2BindingType.ACTION_BINDING) {
      return Tv2ActionContentType.UNKNOWN
    }
    return this.action.binding.metadata.contentType
  }

  public isAction(): boolean {
    return this.action.bindingType === Tv2BindingType.ACTION_BINDING
  }
}
