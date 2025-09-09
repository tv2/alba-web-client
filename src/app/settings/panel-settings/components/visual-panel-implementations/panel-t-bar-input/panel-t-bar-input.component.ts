import { Component, Input } from '@angular/core'
import { PanelInputConfiguration } from '../../../models/panel-input-configuration'
import { NgClass, NgStyle } from '@angular/common';

@Component({
    selector: 'alba-panel-t-bar-input',
    templateUrl: './panel-t-bar-input.component.html',
    styleUrls: ['./panel-t-bar-input.component.scss'],
    standalone: true,
    imports: [NgClass, NgStyle],
})
export class PanelTBarInputComponent {
  @Input()
  public panelInputConfiguration: PanelInputConfiguration

  @Input()
  public isSelected: boolean = false

  public getBackgroundColor(): string {
    return `linear-gradient(${this.panelInputConfiguration.color}, ${this.panelInputConfiguration.color}95, ${this.panelInputConfiguration.color})`
  }
}
