import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { FormGroup } from '@angular/forms'
import { PanelType, SkaarhojModel } from '../../models/panel-enums'
import { PanelInputConfiguration } from '../../models/panel-input-configuration'
import { PanelFormService } from '../../services/panel-form.service'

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

  public saveButtonTooltip?: string

  public form: FormGroup
  public selectedPanelInputFormGroup: FormGroup | undefined

  constructor(private readonly panelFormService: PanelFormService) {}

  public ngOnInit(): void {
    this.form = this.panelFormService.buildPanelLayoutConfigurationForm(this.panelLayoutConfiguration)
    this.form.valueChanges.subscribe(() => this.updateSaveButtonTooltip())
    this.updateSaveButtonTooltip()
  }

  public save(): void {
    this.onSave.emit(this.panelFormService.getPanelLayoutConfigurationFromPanelLayoutConfigurationForm(this.form))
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

  public getPanelInputConfigurations(): PanelInputConfiguration[] {
    return this.panelFormService.getPanelInputConfigurations(this.form)
  }

  public updateSelectedPanelInputConfigurationForm(panelInputConfiguration: PanelInputConfiguration): void {
    const panelInputConfigurationForm: FormGroup | undefined = this.panelFormService.getPanelInputConfigurationForm(this.form, panelInputConfiguration)
    this.selectedPanelInputFormGroup = panelInputConfigurationForm ?? this.panelFormService.createNewPanelInputConfigurationFormGroup(this.form, panelInputConfiguration)
  }
}
