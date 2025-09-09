import { Component, Input } from '@angular/core'
import { PanelInputConfiguration } from '../../../models/panel-input-configuration'
import { NgStyle, NgClass } from '@angular/common';

@Component({
    selector: 'alba-panel-led-display',
    templateUrl: './panel-led-display.component.html',
    styleUrls: ['./panel-led-display.component.scss'],
    standalone: true,
    imports: [NgStyle, NgClass],
})
export class PanelLedDisplayComponent {
  @Input()
  public panelInputConfiguration: PanelInputConfiguration

  @Input()
  public isSelected: boolean = false

  public getBackgroundColor(): string {
    return this.panelInputConfiguration.color ?? ''
  }
}
