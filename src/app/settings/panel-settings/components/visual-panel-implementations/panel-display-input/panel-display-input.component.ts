import { Component, Input } from '@angular/core'
import { PanelInputConfiguration } from '../../../models/panel-input-configuration'
import { NgClass } from '@angular/common';

@Component({
    selector: 'alba-panel-display-input',
    templateUrl: './panel-display-input.component.html',
    styleUrls: ['./panel-display-input.component.scss'],
    standalone: true,
    imports: [NgClass],
})
export class PanelDisplayInputComponent {
  @Input()
  public panelInputConfiguration: PanelInputConfiguration

  @Input()
  public isSelected: boolean = false
}
