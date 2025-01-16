import { Injectable } from '@angular/core'
import { FormArray, FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms'
import { PanelLayoutConfiguration } from '../models/panel-layout-configuration'
import { PanelInputConfiguration } from '../models/panel-input-configuration'

const ID_CONTROL_NAME: string = 'id'
const INPUT_CONFIGURATIONS_CONTROL_NAME: string = 'inputConfigurations'
const COLOR_CONTROL_NAME: string = 'color'
const TEXT_CONTROL_NAME: string = 'text'
const COMMAND_CONTROL_NAME: string = 'command'
const TRIGGERS_ON_CONTROL_NAME: string = 'triggersOn'

@Injectable()
export class PanelFormService {
  constructor(private readonly formBuilder: NonNullableFormBuilder) {}

  public buildPanelLayoutConfigurationForm(panelLayoutConfiguration: PanelLayoutConfiguration): FormGroup {
    return this.formBuilder.group({
      id: this.formBuilder.control(panelLayoutConfiguration.id),
      name: this.formBuilder.control(panelLayoutConfiguration.name, Validators.required),
      type: this.formBuilder.control(panelLayoutConfiguration.type),
      model: this.formBuilder.control(panelLayoutConfiguration.model),
      inputConfigurations: this.buildInputConfigurationFormGroups(panelLayoutConfiguration),
    })
  }

  private buildInputConfigurationFormGroups(panelLayoutConfiguration: PanelLayoutConfiguration): FormArray {
    const formGroups: FormGroup[] = Object.entries(panelLayoutConfiguration.inputConfigurations).map(([id, inputConfiguration]) => {
      const formGroup: FormGroup = this.formBuilder.group({
        id: this.formBuilder.control(id),
        type: this.formBuilder.control(inputConfiguration.type),
      })

      if (inputConfiguration.color) {
        formGroup.addControl(COLOR_CONTROL_NAME, this.formBuilder.control(inputConfiguration.color))
      }

      if (inputConfiguration.text) {
        formGroup.addControl(TEXT_CONTROL_NAME, this.formBuilder.control(inputConfiguration.text))
      }

      if (inputConfiguration.command) {
        formGroup.addControl(COMMAND_CONTROL_NAME, this.formBuilder.control(inputConfiguration.command))
      }

      if (inputConfiguration.triggersOn) {
        formGroup.addControl(TRIGGERS_ON_CONTROL_NAME, this.formBuilder.control(inputConfiguration.triggersOn))
      }

      return formGroup
    })
    return this.formBuilder.array(formGroups)
  }

  public getPanelLayoutConfigurationFromPanelLayoutConfigurationForm(panelLayoutConfigurationForm: FormGroup): PanelLayoutConfiguration {
    const inputConfigurations: Record<string, PanelInputConfiguration> = {}

    const inputConfigurationsFromControl: PanelInputConfiguration[] = panelLayoutConfigurationForm.get(INPUT_CONFIGURATIONS_CONTROL_NAME)?.value
    inputConfigurationsFromControl.forEach(inputConfiguration => (inputConfigurations[inputConfiguration.id] = inputConfiguration))

    return {
      ...panelLayoutConfigurationForm.value,
      inputConfigurations,
    }
  }

  public getPanelInputConfigurations(form: FormGroup): PanelInputConfiguration[] {
    const inputConfigurationFormArray: FormArray | null = form.get(INPUT_CONFIGURATIONS_CONTROL_NAME) as FormArray | null
    if (!inputConfigurationFormArray) {
      return []
    }
    return Object.values(inputConfigurationFormArray.controls).map(control => control.value)
  }

  public getPanelInputConfigurationForm(form: FormGroup, panelInputConfiguration: PanelInputConfiguration): FormGroup | undefined {
    const inputConfigurationFormArray: FormArray = form.get(INPUT_CONFIGURATIONS_CONTROL_NAME) as FormArray
    return inputConfigurationFormArray.controls.find(formGroup => formGroup.get(ID_CONTROL_NAME)?.value === panelInputConfiguration.id) as FormGroup | undefined
  }
}
