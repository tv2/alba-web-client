import { Injectable } from '@angular/core'
import { FormArray, FormControl, FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms'
import { PanelLayoutConfiguration } from '../models/panel-layout-configuration'
import { KeyEvent, PanelCommand, PanelCommandType, PanelInputConfiguration, PanelInputType } from '../models/panel-input-configuration'

const ID_CONTROL_NAME: string = 'id'
const TYPE_CONTROL_NAME: string = 'type'
const INPUT_CONFIGURATIONS_CONTROL_NAME: string = 'inputConfigurations'

const COMMAND_CONTROL_NAME: string = 'command'
const ACTION_ID_CONTROL_NAME: string = 'actionId'
const ACTION_ARGUMENTS_CONTROL_NAME: string = 'actionArguments'

const COLOR_CONTROL_NAME: string = 'color'
const TEXT_CONTROL_NAME: string = 'text'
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
    const formGroups: FormGroup[] = Object.entries(panelLayoutConfiguration.inputConfigurations).map(([id, inputConfiguration]) => this.buildInputConfigurationFormGroup(id, inputConfiguration))
    return this.formBuilder.array(formGroups)
  }

  public createNewPanelInputConfigurationFormGroup(form: FormGroup, panelInputConfiguration: PanelInputConfiguration): FormGroup {
    const panelInputConfigurationFormGroup: FormGroup = this.buildInputConfigurationFormGroup(panelInputConfiguration.id, panelInputConfiguration)

    const inputConfigurationFormArray: FormArray = form.get(INPUT_CONFIGURATIONS_CONTROL_NAME) as FormArray
    inputConfigurationFormArray.push(panelInputConfigurationFormGroup)

    return panelInputConfigurationFormGroup
  }

  private buildInputConfigurationFormGroup(id: string, inputConfiguration: Omit<PanelInputConfiguration, 'id'>): FormGroup {
    const formGroup: FormGroup = this.formBuilder.group({
      id: this.formBuilder.control(id, Validators.required),
      type: this.formBuilder.control(inputConfiguration.type, Validators.required),
    })

    if (this.shouldAddColorControl(inputConfiguration)) {
      formGroup.addControl(COLOR_CONTROL_NAME, this.formBuilder.control(inputConfiguration.color ?? ''))
    }

    if (inputConfiguration.text) {
      formGroup.addControl(TEXT_CONTROL_NAME, this.formBuilder.control(inputConfiguration.text))
    }

    if (inputConfiguration.command) {
      formGroup.addControl(COMMAND_CONTROL_NAME, this.createCommandFormGroup(inputConfiguration.command))
    }

    if (inputConfiguration.triggersOn) {
      formGroup.addControl(TRIGGERS_ON_CONTROL_NAME, this.formBuilder.control(inputConfiguration.triggersOn))
    }

    return formGroup
  }

  private shouldAddColorControl(inputConfiguration: Omit<PanelInputConfiguration, 'id'>): boolean {
    return !!inputConfiguration.color || (!!inputConfiguration.command && [PanelCommandType.ACTION, PanelCommandType.MODIFIER].includes(inputConfiguration.command.type))
  }

  private createCommandFormGroup(command?: PanelCommand): FormGroup {
    switch (command?.type) {
      case PanelCommandType.ACTION: {
        return this.createActionCommandFormGroup(command.actionId, command.actionArguments)
      }
      case PanelCommandType.DISPLAY: {
        return this.createDisplayCommandGroup()
      }
      case PanelCommandType.MODIFIER: {
        return this.createModifierCommandGroup(command.modifier)
      }
      case PanelCommandType.T_BAR: {
        return this.createTBarCommandGroup()
      }
      default: {
        throw new Error(`Not supported PanelCommandType`)
      }
    }
  }

  private createEmptyCommandFormGroup(commandType: PanelCommandType): FormGroup {
    switch (commandType) {
      case PanelCommandType.ACTION: {
        return this.createActionCommandFormGroup()
      }
      case PanelCommandType.DISPLAY: {
        return this.createDisplayCommandGroup()
      }
      case PanelCommandType.MODIFIER: {
        return this.createModifierCommandGroup()
      }
      case PanelCommandType.T_BAR: {
        return this.createTBarCommandGroup()
      }
      default: {
        throw new Error(`Not supported PanelCommandType: ${commandType}`)
      }
    }
  }

  private createActionCommandFormGroup(actionId?: string, actionArguments?: unknown): FormGroup {
    return this.formBuilder.group({
      type: this.formBuilder.control(PanelCommandType.ACTION, Validators.required),
      actionId: this.formBuilder.control(actionId ?? '', [Validators.required, Validators.min(1)]),
      actionArguments: this.formBuilder.control(actionArguments, actionArguments ? [Validators.required, Validators.min(1), Validators.minLength(1)] : []),
    })
  }

  private createDisplayCommandGroup(): FormGroup {
    return this.formBuilder.group({
      type: this.formBuilder.control(PanelCommandType.DISPLAY, Validators.required),
    })
  }

  private createModifierCommandGroup(modifier?: string): FormGroup {
    return this.formBuilder.group({
      type: this.formBuilder.control(PanelCommandType.MODIFIER, Validators.required),
      modifier: this.formBuilder.control(modifier ?? '', [Validators.required, Validators.min(1)]),
    })
  }

  private createTBarCommandGroup(): FormGroup {
    return this.formBuilder.group({
      type: this.formBuilder.control(PanelCommandType.T_BAR, Validators.required),
    })
  }

  public addActionControlsToPanelInputConfigurationForm(panelInputConfigurationForm: FormGroup): void {
    if (!panelInputConfigurationForm.get(COLOR_CONTROL_NAME)) {
      panelInputConfigurationForm.addControl(COLOR_CONTROL_NAME, this.formBuilder.control(''))
    }

    if (!panelInputConfigurationForm.get(TRIGGERS_ON_CONTROL_NAME)) {
      panelInputConfigurationForm.addControl(TRIGGERS_ON_CONTROL_NAME, this.formBuilder.control([KeyEvent.PRESSED]))
    }

    panelInputConfigurationForm.addControl(COMMAND_CONTROL_NAME, this.createEmptyCommandFormGroup(PanelCommandType.ACTION))
  }

  public clearInputConfigurationControls(panelInputConfigurationForm: FormGroup): void {
    panelInputConfigurationForm.removeControl(COMMAND_CONTROL_NAME)
    panelInputConfigurationForm.removeControl(COLOR_CONTROL_NAME)
    panelInputConfigurationForm.removeControl(TRIGGERS_ON_CONTROL_NAME)
    panelInputConfigurationForm.removeControl(TEXT_CONTROL_NAME)
  }

  public getPanelLayoutConfigurationFromPanelLayoutConfigurationForm(panelLayoutConfigurationForm: FormGroup): PanelLayoutConfiguration {
    const inputConfigurations: Record<string, PanelInputConfiguration> = {}

    const inputConfigurationsFromControl: PanelInputConfiguration[] = panelLayoutConfigurationForm.get(INPUT_CONFIGURATIONS_CONTROL_NAME)?.value
    inputConfigurationsFromControl.filter(inputConfiguration => inputConfiguration.command).forEach(inputConfiguration => (inputConfigurations[inputConfiguration.id] = inputConfiguration))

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

  public getPanelInputConfigurationName(panelInputConfigurationForm: FormGroup): string {
    const type = panelInputConfigurationForm.get(TYPE_CONTROL_NAME)?.value
    const id = panelInputConfigurationForm.get(ID_CONTROL_NAME)?.value
    return `${type} ${id}`
  }

  public getPanelInputConfigurationType(panelInputConfigurationForm: FormGroup): PanelInputType {
    return panelInputConfigurationForm.get(TYPE_CONTROL_NAME)?.value
  }

  public getPanelCommandType(panelInputConfigurationForm: FormGroup): PanelCommandType | undefined {
    const commandFormGroup: FormGroup | undefined = panelInputConfigurationForm.get(COMMAND_CONTROL_NAME) as FormGroup | undefined
    if (!commandFormGroup) {
      return undefined
    }
    return commandFormGroup.get(TYPE_CONTROL_NAME)?.value
  }

  public getActionIdFormControl(panelInputConfigurationForm: FormGroup): FormControl {
    return panelInputConfigurationForm.get(COMMAND_CONTROL_NAME)?.get(ACTION_ID_CONTROL_NAME) as FormControl
  }

  public getActionArgumentsFormControl(panelInputConfigurationForm: FormGroup): FormControl {
    return panelInputConfigurationForm.get(COMMAND_CONTROL_NAME)?.get(ACTION_ARGUMENTS_CONTROL_NAME) as FormControl
  }
}
