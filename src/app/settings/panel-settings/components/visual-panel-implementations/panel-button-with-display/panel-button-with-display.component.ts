import { Component, Input } from '@angular/core'
import { PanelInputConfiguration } from '../../../models/panel-input-configuration'
import { NgClass, NgStyle } from '@angular/common';

@Component({
    selector: 'alba-panel-button-with-display',
    templateUrl: './panel-button-with-display.component.html',
    styleUrls: ['./panel-button-with-display.component.scss'],
    standalone: true,
    imports: [NgClass, NgStyle],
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
