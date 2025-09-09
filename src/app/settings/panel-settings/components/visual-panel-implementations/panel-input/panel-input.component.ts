import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core'
import { PanelInputConfiguration, PanelInputType } from '../../../models/panel-input-configuration'
import { NgSwitch, NgSwitchCase } from '@angular/common';
import { PanelButtonInputComponent } from '../panel-button-input/panel-button-input.component';
import { PanelDisplayInputComponent } from '../panel-display-input/panel-display-input.component';
import { PanelLedDisplayComponent } from '../panel-led-display/panel-led-display.component';
import { PanelButtonWithDisplayComponent } from '../panel-button-with-display/panel-button-with-display.component';
import { PanelTBarInputComponent } from '../panel-t-bar-input/panel-t-bar-input.component';

@Component({
    selector: 'alba-panel-input',
    templateUrl: './panel-input.component.html',
    styleUrls: ['./panel-input.component.scss'],
    standalone: true,
    imports: [
        NgSwitch,
        NgSwitchCase,
        PanelButtonInputComponent,
        PanelDisplayInputComponent,
        PanelLedDisplayComponent,
        PanelButtonWithDisplayComponent,
        PanelTBarInputComponent,
    ],
})
export class PanelInputComponent {
  protected readonly PanelInputType = PanelInputType

  @Input()
  public panelInputConfiguration: PanelInputConfiguration

  @Input()
  public isSelected: boolean = false

  @Output()
  public inputClicked: EventEmitter<PanelInputConfiguration> = new EventEmitter()

  @HostListener('click')
  protected emitClicked(): void {
    this.inputClicked.emit(this.panelInputConfiguration)
  }
}
