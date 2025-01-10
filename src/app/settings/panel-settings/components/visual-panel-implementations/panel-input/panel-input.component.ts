import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core'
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

  @Input()
  public isSelected: boolean = false

  @Output()
  public inputClicked: EventEmitter<PanelInputConfiguration> = new EventEmitter()

  // The method 'emitClicked' is bound to the HostListener and called by that.
  // Hence, the need for the 'ts-ignore'. The 'eslint-disable' is to disable the lint error of using ts-ignore...
  @HostListener('click')
  // eslint-disable-next-line
  // @ts-ignore noUnusedLocals
  private emitClicked(): void {
    this.inputClicked.emit(this.panelInputConfiguration)
  }
}
