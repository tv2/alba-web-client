import { Component, Input } from '@angular/core'
import { PanelInputConfiguration, PanelInputType } from '../../../models/panel-input-configuration'

@Component({
  selector: 'sofie-panel-input',
  templateUrl: './panel-input.component.html',
  styleUrls: ['./panel-input.component.scss'],
})
export class PanelInputComponent {
  protected readonly PanelInputType = PanelInputType

  @Input()
  public panelInputConfiguration: PanelInputConfiguration
}
