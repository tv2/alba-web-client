import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { FormGroup } from '@angular/forms'
import { PanelType, SkaarhojModel } from '../../models/panel-enums'
import { PanelInputConfiguration } from '../../models/panel-input-configuration'
import { PanelFormService } from '../../services/panel-form.service'
import { PanelInputModifierStateService } from '../../services/panel-input-modifier-state.service'
import { SelectOption } from '../../../../shared/models/select-option'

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

  public modifierOptions: SelectOption<string>[] = []
  public selectedModifierIds: string[] = []

  constructor(
    private readonly panelFormService: PanelFormService,
    private readonly modifierStateService: PanelInputModifierStateService
  ) {}

  public ngOnInit(): void {
    this.form = this.panelFormService.buildPanelLayoutConfigurationForm(this.panelLayoutConfiguration)
    this.form.valueChanges.subscribe(() => this.updateSaveButtonTooltip())
    this.updateSaveButtonTooltip()
    this.updateModifierOptions()
  }

  private updateSaveButtonTooltip(): void {
    const errorMessages: string[] = this.panelFormService.getErrorMessagesForPanelLayoutConfigurationForm(this.form)
    if (errorMessages.length > 0) {
      this.saveButtonTooltip = $localize`common.form-required-field.button-tooltip` + ` ${errorMessages.join(', ')}`
    } else {
      this.saveButtonTooltip = undefined
    }
  }

  private updateModifierOptions(): void {
    this.modifierStateService.subscribeToPanelInputModifiers(modifiers => {
      this.modifierOptions = modifiers.map(modifier => {
        return {
          value: modifier.id,
          name: modifier.name,
        }
      })
    })
  }

  public save(): void {
    this.onSave.emit(this.panelFormService.getPanelLayoutConfigurationFromPanelLayoutConfigurationForm(this.form))
  }

  public cancel(): void {
    this.onCancel.emit()
  }

  public getPanelInputConfigurations(): PanelInputConfiguration[] {
    return this.panelFormService.getPanelInputConfigurations(this.form)
  }

  public updateSelectedPanelInputConfigurationForm(panelInputConfiguration: PanelInputConfiguration): void {
    const panelInputConfigurationForm: FormGroup | undefined = this.panelFormService.getPanelInputConfigurationForm(this.form, panelInputConfiguration)
    this.selectedPanelInputFormGroup = panelInputConfigurationForm ?? this.panelFormService.createNewPanelInputConfigurationFormGroup(this.form, panelInputConfiguration)
  }

  public updateSelectedModifierIds(selectedModifierIds: string[]): void {
    this.selectedModifierIds = selectedModifierIds
  }
}
