import { Component, Input } from '@angular/core'
import { KeyBinding } from '../../../keyboard/value-objects/key-binding'
import { Rundown } from '../../../core/models/rundown'

@Component({
  selector: 'sofie-producer-shelf',
  templateUrl: './producer-shelf.component.html',
  styleUrls: ['./producer-shelf.component.scss'],
})
export class ProducerShelfComponent {
  @Input()
  public keyBindings: KeyBinding[]

  @Input()
  public keystrokes: string[]

  @Input()
  public rundown: Rundown
}
