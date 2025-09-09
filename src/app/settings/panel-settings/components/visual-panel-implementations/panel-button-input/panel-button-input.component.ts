import { Component, Input } from '@angular/core'
import { PanelInputConfiguration } from '../../../models/panel-input-configuration'
import { NgStyle, NgClass } from '@angular/common';

@Component({
    selector: 'alba-panel-button-input',
    templateUrl: './panel-button-input.component.html',
    styleUrls: ['./panel-button-input.component.scss'],
    standalone: true,
    imports: [NgStyle, NgClass],
})
export class PanelButtonInputComponent {
  @Input()
  public panelInputConfiguration: PanelInputConfiguration

  @Input()
  public isSelected: boolean = false

  public getBackgroundColor(): string {
    return this.panelInputConfiguration.color ?? ''
  }
}
