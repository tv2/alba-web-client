import { Component, Input } from '@angular/core'
import { PanelInputConfiguration } from '../../../models/panel-input-configuration'

@Component({
  selector: 'sofie-panel-display-input',
  templateUrl: './panel-display-input.component.html',
  styleUrls: ['./panel-display-input.component.scss'],
})
export class PanelDisplayInputComponent {
  @Input()
  public panelInputConfiguration: PanelInputConfiguration

  @Input()
  public isSelected: boolean = false
}
