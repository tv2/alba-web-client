import { Component, EventEmitter, Input, Output } from '@angular/core'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'

@Component({
  selector: 'sofie-create-panel-layout-configuration',
  templateUrl: './create-panel-layout-configuration.component.html',
  styleUrls: ['./create-panel-layout-configuration.component.scss'],
})
export class CreatePanelLayoutConfigurationComponent {
  @Input()
  public panelLayoutConfiguration?: PanelLayoutConfiguration

  @Output()
  public onSave: EventEmitter<PanelLayoutConfiguration> = new EventEmitter()
  @Output()
  public onCancel: EventEmitter<void> = new EventEmitter()
}
