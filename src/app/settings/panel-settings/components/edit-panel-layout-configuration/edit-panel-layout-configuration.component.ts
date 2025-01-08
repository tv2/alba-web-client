import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms'
import { PanelType, SkaarhojModel } from '../../models/panel-enums'

@Component({
  selector: 'sofie-edit-panel-layout-configuration',
  templateUrl: './edit-panel-layout-configuration.component.html',
  styleUrls: ['./edit-panel-layout-configuration.component.scss'],
})
export class EditPanelLayoutConfigurationComponent implements OnInit {
  protected readonly PanelType = PanelType
  protected readonly SkaarhojModel = SkaarhojModel

  @Input()
  public panelLayoutConfiguration: PanelLayoutConfiguration

  @Output()
  public onSave: EventEmitter<PanelLayoutConfiguration> = new EventEmitter()
  @Output()
  public onCancel: EventEmitter<void> = new EventEmitter()

  public form: FormGroup
  public saveButtonTooltip?: string

  constructor(private readonly formBuilder: NonNullableFormBuilder) {}

  public ngOnInit(): void {
    this.form = this.formBuilder.group({
      id: this.formBuilder.control(this.panelLayoutConfiguration.id),
      name: this.formBuilder.control(this.panelLayoutConfiguration.name, Validators.required),
      type: this.formBuilder.control(this.panelLayoutConfiguration.type),
      model: this.formBuilder.control(this.panelLayoutConfiguration.model),
      inputConfigurations: this.formBuilder.control(this.panelLayoutConfiguration.inputConfigurations),
    })

    this.form.valueChanges.subscribe(() => this.updateSaveButtonTooltip())
    this.updateSaveButtonTooltip()
  }

  public save(): void {
    this.onSave.emit(this.form.value)
  }

  public cancel(): void {
    this.onCancel.emit()
  }

  private updateSaveButtonTooltip(): void {
    const invalidControlsLabels: string[] = this.findInvalidControlsLabels()
    if (invalidControlsLabels.length > 0) {
      this.saveButtonTooltip = $localize`common.form-required-field.button-tooltip` + ` ${invalidControlsLabels.join(', ')}`
    } else {
      this.saveButtonTooltip = undefined
    }
  }

  private findInvalidControlsLabels(): string[] {
    return Object.entries(this.form.controls)
      .filter(([, control]) => !control.valid)
      .map(([controlId]) => this.translateControl(controlId))
  }

  private translateControl(controlId: string): string {
    switch (controlId) {
      case 'name':
        return $localize`edit-panel-layout-configuration.name.label`
      default:
        return controlId
    }
  }
}
