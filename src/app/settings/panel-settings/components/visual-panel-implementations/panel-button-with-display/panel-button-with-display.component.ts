import { Component, Input } from '@angular/core'
import { PanelInputConfiguration } from '../../../models/panel-input-configuration'

@Component({
  selector: 'sofie-panel-button-with-display',
  templateUrl: './panel-button-with-display.component.html',
  styleUrls: ['./panel-button-with-display.component.scss'],
})
export class PanelButtonWithDisplayComponent {
  @Input()
  public panelInputConfiguration: PanelInputConfiguration

  @Input()
  public isSelected: boolean = false

  public getBackgroundColor(): string {
    return this.panelInputConfiguration.color ?? ''
  }
}
