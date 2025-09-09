import { Component, EventEmitter, OnInit, Output } from '@angular/core'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { FormGroup, NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms'
import { PanelModel, PanelType, SkaarhojModel } from '../../models/panel-enums'
import { SelectOption } from '../../../../shared/models/select-option'
import { SelectComponent } from '../../../../shared/components/select/select.component';
import { TextInputComponent } from '../../../../shared/components/text-input/text-input.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';

@Component({
    selector: 'alba-create-panel-layout-configuration',
    templateUrl: './create-panel-layout-configuration.component.html',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        SelectComponent,
        TextInputComponent,
        ButtonGroupComponent,
        ButtonComponent,
        SpacerComponent,
    ],
})
export class CreatePanelLayoutConfigurationComponent implements OnInit {
  @Output()
  public onSave: EventEmitter<PanelLayoutConfiguration> = new EventEmitter()
  @Output()
  public onCancel: EventEmitter<void> = new EventEmitter()

  public form: FormGroup

  public typeOptions: SelectOption<PanelType>[] = [
    {
      name: PanelType.SKAARHOJ,
      value: PanelType.SKAARHOJ,
    },
  ]

  public modelOptions: SelectOption<PanelModel>[] = []

  public saveButtonTooltip?: string

  constructor(private readonly formBuilder: NonNullableFormBuilder) {}

  public ngOnInit(): void {
    this.form = this.formBuilder.group({
      type: this.formBuilder.control(PanelType.SKAARHOJ, Validators.required),
      model: this.formBuilder.control('', Validators.required),
      name: this.formBuilder.control('', Validators.required),
      inputConfigurations: this.formBuilder.control({}),
    })

    this.form.get('type')?.valueChanges.subscribe((panelType: PanelType) => this.updateModelOptions(panelType))
    this.updateModelOptions(PanelType.SKAARHOJ)

    this.form.valueChanges.subscribe(() => this.updateSaveButtonTooltip())
    this.updateSaveButtonTooltip()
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
      case 'type':
        return $localize`create-panel-layout-configuration.type.label`
      case 'model':
        return $localize`create-panel-layout-configuration.model.label`
      case 'name':
        return $localize`create-panel-layout-configuration.name.label`
      default:
        return controlId
    }
  }
}
