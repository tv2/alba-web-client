import { Component, Input } from '@angular/core'
import { Tv2ActionContentType } from '../../models/tv2-action'
import { KeyboardShortcutBinding, KeyboardShortcutBindingType } from '../../models/keyboard-shortcut-bindings'

@Component({
  selector: 'sofie-macro-box',
  templateUrl: './keyboard-shortcut-box.component.html',
  styleUrls: ['./keyboard-shortcut-box.component.scss'],
})
export class KeyboardShortcutBoxComponent {
  @Input() public action: KeyboardShortcutBinding
  @Input() public highlight: boolean

  public getActionContentType(): Tv2ActionContentType {
    if (this.action.bindingType !== KeyboardShortcutBindingType.ACTION_BINDING) {
      return Tv2ActionContentType.UNKNOWN
    }
    return this.action.binding.metadata.contentType
  }

  public isAction(): boolean {
    return this.action.bindingType === KeyboardShortcutBindingType.ACTION_BINDING
  }
}
