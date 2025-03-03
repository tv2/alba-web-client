import { Component, EventEmitter, Output } from '@angular/core'
import { Macro } from '../../../../shared/models/macro'

@Component({
  selector: 'sofie-edit-macro',
  templateUrl: './edit-macro.component.html',
  styleUrls: ['./edit-macro.component.scss'],
})
export class EditMacroComponent {
  @Output() onSave: EventEmitter<Macro> = new EventEmitter()
}
