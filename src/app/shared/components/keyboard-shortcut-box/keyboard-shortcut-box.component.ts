import { Component, Input } from '@angular/core'
import { Tv2ActionContentType } from '../../models/tv2-action'
import { KeyboardShortcutBinding, KeyboardShortcutBindingType } from '../../models/keyboard-shortcut-bindings'

@Component({
  selector: 'sofie-keyboard-shortcut-box',
  templateUrl: './keyboard-shortcut-box.component.html',
  styleUrls: ['./keyboard-shortcut-box.component.scss'],
})
export class KeyboardShortcutBoxComponent {
  @Input() public shortcut: KeyboardShortcutBinding
  @Input() public highlight: boolean

  public getActionContentType(): Tv2ActionContentType {
    if (this.shortcut.bindingType !== KeyboardShortcutBindingType.ACTION_BINDING) {
      return Tv2ActionContentType.UNKNOWN
    }
    return this.shortcut.binding.metadata.contentType
  }

  public isAction(): boolean {
    return this.shortcut.bindingType === KeyboardShortcutBindingType.ACTION_BINDING
  }
}
