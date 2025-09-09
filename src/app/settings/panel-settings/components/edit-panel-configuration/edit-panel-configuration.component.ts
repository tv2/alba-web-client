import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { FormGroup, NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms'
import { PanelConfiguration } from '../../models/panel-configuration'
import { PanelModel, PanelType, SkaarhojModel } from '../../models/panel-enums'
import { SelectOption } from '../../../../shared/models/select-option'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { PanelLayoutConfigurationStateService } from '../../services/panel-layout-configuration-state.service'
import { PanelTypeAndModelValidatorService } from '../../services/panel-type-and-model-validator.service'
import { SelectComponent } from '../../../../shared/components/select/select.component';
import { TextInputComponent } from '../../../../shared/components/text-input/text-input.component';
import { CheckboxComponent } from '../../../../shared/components/checkbox/checkbox.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';

const PANEL_GROUP_ID: string = 'DEFAULT_PANEL_GROUP_ID'

@Component({
    selector: 'alba-edit-panel-configuration',
    templateUrl: './edit-panel-configuration.component.html',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        SelectComponent,
        TextInputComponent,
        CheckboxComponent,
        ButtonGroupComponent,
        ButtonComponent,
        SpacerComponent,
    ],
})
export class EditPanelConfigurationComponent implements OnInit {
  @Input() public panelConfiguration?: PanelConfiguration

  @Output() public onSave: EventEmitter<PanelConfiguration> = new EventEmitter()
  @Output() public onCancel: EventEmitter<void> = new EventEmitter()

  public form: FormGroup

  public typeOptions: SelectOption<PanelType>[] = [
    {
      name: PanelType.SKAARHOJ,
      value: PanelType.SKAARHOJ,
    },
  ]

  public modelOptions: SelectOption<PanelModel>[] = []
  public panelLayoutConfigurationOptions: SelectOption<string>[] = []

  public saveButtonTooltip?: string

  constructor(
    private readonly formBuilder: NonNullableFormBuilder,
    private readonly panelLayoutConfigurationStateService: PanelLayoutConfigurationStateService,
    private readonly panelTypeAndModelValidator: PanelTypeAndModelValidatorService
  ) {}

  public ngOnInit(): void {
    this.form = this.formBuilder.group({
      id: this.formBuilder.control(this.panelConfiguration?.id),
      type: this.formBuilder.control(this.panelConfiguration?.type ?? PanelType.SKAARHOJ, Validators.required),
      model: this.formBuilder.control(this.panelConfiguration?.model, Validators.required),
      hostname: this.formBuilder.control(this.panelConfiguration?.hostname ?? '', Validators.required),
      panelGroupId: this.formBuilder.control(PANEL_GROUP_ID),
      panelLayoutConfigurationId: this.formBuilder.control(this.panelConfiguration?.panelLayoutConfigurationId ?? ''),
      isDisabled: this.formBuilder.control(this.panelConfiguration?.isDisabled ?? false),
    })

    this.form.get('type')?.valueChanges.subscribe((panelType: PanelType) => this.updateModelOptions(panelType))
    this.form.get('model')?.valueChanges.subscribe((panelModel: PanelModel) => this.updatePanelLayoutConfigurationOptions(panelModel))

    this.updateModelOptions(this.panelConfiguration?.type ?? PanelType.SKAARHOJ)
    if (this.panelConfiguration?.model) {
      this.updatePanelLayoutConfigurationOptions(this.panelConfiguration.model)
    }

    this.updateSaveButtonTooltip()
    this.form.valueChanges.subscribe(() => this.updateSaveButtonTooltip())
  }

  public save(): void {
    if (!this.form.valid) {
      return
    }
    this.onSave.emit(this.form.value)
  }

  public cancel(): void {
    this.onCancel.emit()
  }

  private updateModelOptions(panelType: PanelType): void {
    switch (panelType) {
      case PanelType.SKAARHOJ: {
        this.modelOptions = [
          {
            name: SkaarhojModel.MK48,
            value: SkaarhojModel.MK48,
          },
          {
            name: SkaarhojModel.MKT1A,
            value: SkaarhojModel.MKT1A,
          },
        ]
        break
      }
      default: {
        this.modelOptions = []
      }
    }
  }

  private updatePanelLayoutConfigurationOptions(panelModel: PanelModel): void {
    const panelType: PanelType | undefined = this.form.get('type')?.value
    if (!panelType || !this.panelTypeAndModelValidator.isTypeAndModelCombinationValid(panelType, panelModel)) {
      this.panelLayoutConfigurationOptions = []
      return
    }

    this.clearPanelLayoutConfigurationIfInvalidCombination()
    this.panelLayoutConfigurationOptions = this.findAvailablePanelLayoutConfigurationOptions(panelType, panelModel)
  }

  private findAvailablePanelLayoutConfigurationOptions(panelType: PanelType, panelModel: PanelModel): SelectOption<string>[] {
    const panelLayoutConfigurations: PanelLayoutConfiguration[] = this.panelLayoutConfigurationStateService.getPanelLayoutConfigurations()
    const availablePanelLayoutConfigurations: PanelLayoutConfiguration[] = panelLayoutConfigurations.filter(configuration => configuration.type === panelType && configuration.model === panelModel)
    return availablePanelLayoutConfigurations.map(configuration => {
      return {
        name: configuration.name,
        value: configuration.id,
      }
    })
  }

  private clearPanelLayoutConfigurationIfInvalidCombination(): void {
    const panelLayoutConfigurationId: string | undefined = this.form.get('panelLayoutConfigurationId')?.value
    const selectedPanelLayoutConfiguration: PanelLayoutConfiguration | undefined = this.panelLayoutConfigurationStateService
      .getPanelLayoutConfigurations()
      .find(configuration => configuration.id === panelLayoutConfigurationId)

    if (this.form.get('model')?.value === selectedPanelLayoutConfiguration?.model) {
      return
    }
    this.form.get('panelLayoutConfigurationId')?.setValue('')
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
      case 'type':
        return $localize`edit-panel-configuration.type.label`
      case 'model':
        return $localize`edit-panel-configuration.model.label`
      case 'hostname':
        return $localize`edit-panel-configuration.hostname.label`
      case 'isDisabled':
        return $localize`edit-panel-configuration.is-disabled.label`
      default:
        return controlId
    }
  }
}
