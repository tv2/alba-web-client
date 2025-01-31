import { Component, Input } from '@angular/core'
import { PanelInputConfiguration } from '../../../models/panel-input-configuration'

@Component({
  selector: 'sofie-panel-t-bar-input',
  templateUrl: './panel-t-bar-input.component.html',
  styleUrls: ['./panel-t-bar-input.component.scss'],
})
export class PanelTBarInputComponent {
  @Input()
  public panelInputConfiguration: PanelInputConfiguration

  @Input()
  public isSelected: boolean = false

  public getBackgroundColor(): string {
    return this.panelInputConfiguration.color ?? ''
  }
}
