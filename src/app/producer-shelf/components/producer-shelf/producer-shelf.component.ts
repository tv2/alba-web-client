import { ChangeDetectionStrategy, Component, Input } from '@angular/core'
import { KeyBinding } from '../../../keyboard/value-objects/key-binding'
import { Rundown } from '../../../core/models/rundown'
import { ActionPanelsComponent } from '../action-panels/action-panels.component'
import { VirtualKeyboardComponent } from '../../../keyboard/components/virtual-keyboard/virtual-keyboard.component'
import { StaticActionsComponent } from '../static-buttons/static-actions.component'
import { ShelfActionPanelConfiguration } from '../../../shared/models/shelf-configuration'

@Component({
  selector: 'alba-producer-shelf',
  templateUrl: './producer-shelf.component.html',
  styleUrls: ['./producer-shelf.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ActionPanelsComponent, VirtualKeyboardComponent, StaticActionsComponent],
})
export class ProducerShelfComponent {
  @Input() public keyBindings: KeyBinding[]
  @Input() public keystrokes: string[]
  @Input() public rundown: Rundown
  @Input() public staticActionIds: string[] = []
  @Input() public actionPanelConfigurations: ShelfActionPanelConfiguration[] = []
}
