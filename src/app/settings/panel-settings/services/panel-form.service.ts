import { Injectable } from '@angular/core'
import { AbstractControl, FormArray, FormControl, FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms'
import { PanelLayoutConfiguration } from '../models/panel-layout-configuration'
import { KeyEvent, PanelCommand, PanelCommandType, PanelInputConfiguration, PanelInputType } from '../models/panel-input-configuration'
import { Logger } from '../../../core/abstractions/logger.service'

interface AbstractControlWithId {
  id: string
  control: AbstractControl
}

const ERROR_MESSAGE_SEPARATOR: string = '; '

const ID_CONTROL_NAME: string = 'id'
const TYPE_CONTROL_NAME: string = 'type'
const NAME_CONTROL_NAME: string = 'name'
const INPUT_CONFIGURATIONS_CONTROL_NAME: string = 'inputConfigurations'

const COMMAND_CONTROL_NAME: string = 'command'
const ACTION_ID_CONTROL_NAME: string = 'actionId'
const ACTION_ARGUMENTS_CONTROL_NAME: string = 'actionArguments'
const MODIFIER_ARGUMENTS_CONTROL_NAME: string = 'modifier'
const MACRO_ID_CONTROL_NAME: string = 'macroId'

const COLOR_CONTROL_NAME: string = 'color'
const TEXT_CONTROL_NAME: string = 'text'
const TRIGGERS_ON_CONTROL_NAME: string = 'triggersOn'

const MODIFIER_ID_DELIMITER: string = ';'

@Injectable()
export class PanelFormService {
  private readonly logger: Logger

  constructor(
    private readonly formBuilder: NonNullableFormBuilder,
    logger: Logger
  ) {
    this.logger = logger.tag('PanelFormService')
  }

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
    const firstCharIsNotTheModifierDelimiter: RegExp = new RegExp(`^[^${MODIFIER_ID_DELIMITER}]`)
    const formGroup: FormGroup = this.formBuilder.group({
      id: this.formBuilder.control(id, [Validators.required, Validators.pattern(firstCharIsNotTheModifierDelimiter)]),
      type: this.formBuilder.control(inputConfiguration.type, Validators.required),
    })

    if (this.shouldAddColorControl(inputConfiguration)) {
      formGroup.addControl(COLOR_CONTROL_NAME, this.formBuilder.control(inputConfiguration.color ?? ''))
    }

    if (this.shouldAddTextControl(inputConfiguration)) {
      formGroup.addControl(TEXT_CONTROL_NAME, this.formBuilder.control(inputConfiguration.text ?? ''))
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
    return !!inputConfiguration.color || (!!inputConfiguration.command && [PanelCommandType.ACTION, PanelCommandType.MODIFIER, PanelCommandType.T_BAR].includes(inputConfiguration.command.type))
  }

  private shouldAddTextControl(inputConfiguration: Omit<PanelInputConfiguration, 'id'>): boolean {
    return !!inputConfiguration.text || [PanelInputType.DISPLAY, PanelInputType.BUTTON_WITH_DISPLAY].includes(inputConfiguration.type)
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
      case PanelCommandType.MACRO: {
        return this.createMacroCommandGroup(command.macroId)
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
      case PanelCommandType.MACRO: {
        return this.createMacroCommandGroup()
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

  private createMacroCommandGroup(macroId?: string): FormGroup {
    return this.formBuilder.group({
      type: this.formBuilder.control(PanelCommandType.MACRO, Validators.required),
      macroId: this.formBuilder.control(macroId ?? '', [Validators.required, Validators.min(1)]),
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

  public addTBarControlsToPanelInputConfigurationForm(panelInputConfigurationForm: FormGroup): void {
    if (!panelInputConfigurationForm.get(COLOR_CONTROL_NAME)) {
      panelInputConfigurationForm.addControl(COLOR_CONTROL_NAME, this.formBuilder.control(''))
    }
    panelInputConfigurationForm.addControl(COMMAND_CONTROL_NAME, this.createEmptyCommandFormGroup(PanelCommandType.T_BAR))
  }

  public addTextControlToPanelInputConfigurationForm(panelInputConfigurationForm: FormGroup): void {
    if (!panelInputConfigurationForm.get(TEXT_CONTROL_NAME)) {
      panelInputConfigurationForm.addControl(TEXT_CONTROL_NAME, this.formBuilder.control(''))
    }
  }

  public addTextCommandToPanelInputConfigurationForm(panelInputConfigurationForm: FormGroup): void {
    this.addTextControlToPanelInputConfigurationForm(panelInputConfigurationForm)
    panelInputConfigurationForm.addControl(COMMAND_CONTROL_NAME, this.createEmptyCommandFormGroup(PanelCommandType.DISPLAY))
  }

  public addModifierCommandToPanelInputConfigurationForm(panelInputConfigurationForm: FormGroup): void {
    if (!panelInputConfigurationForm.get(COLOR_CONTROL_NAME)) {
      panelInputConfigurationForm.addControl(COLOR_CONTROL_NAME, this.formBuilder.control(''))
    }

    if (!panelInputConfigurationForm.get(TRIGGERS_ON_CONTROL_NAME)) {
      panelInputConfigurationForm.addControl(TRIGGERS_ON_CONTROL_NAME, this.formBuilder.control([KeyEvent.PRESSED, KeyEvent.RELEASED]))
    }

    panelInputConfigurationForm.addControl(COMMAND_CONTROL_NAME, this.createEmptyCommandFormGroup(PanelCommandType.MODIFIER))
  }

  public swapCommandGroupToAction(panelInputConfigurationForm: FormGroup): void {
    panelInputConfigurationForm.setControl(COMMAND_CONTROL_NAME, this.createEmptyCommandFormGroup(PanelCommandType.ACTION))
  }

  public swapCommandGroupToMacro(panelInputConfigurationForm: FormGroup): void {
    panelInputConfigurationForm.setControl(COMMAND_CONTROL_NAME, this.createEmptyCommandFormGroup(PanelCommandType.MACRO))
  }

  public addModifierFormToFormGroup(parentForm: FormGroup, inputConfigurationForm: FormGroup, commandType: PanelCommandType): void {
    let modifierPanelInputConfiguration: PanelInputConfiguration
    switch (commandType) {
      case PanelCommandType.ACTION: {
        modifierPanelInputConfiguration = this.createEmptyActionPanelConfiguration(inputConfigurationForm)
        break
      }
      case PanelCommandType.DISPLAY: {
        modifierPanelInputConfiguration = this.createEmptyDisplayPanelConfiguration(inputConfigurationForm)
        break
      }
      default: {
        throw new Error('Unsupported ModifierForm for command')
      }
    }
    this.createNewPanelInputConfigurationFormGroup(parentForm, modifierPanelInputConfiguration)
  }

  private createEmptyActionPanelConfiguration(inputConfigurationForm: FormGroup): PanelInputConfiguration {
    const id: string = inputConfigurationForm.get(ID_CONTROL_NAME)?.value ?? 'invalid-input-configuration-id'
    return {
      id: `${MODIFIER_ID_DELIMITER}${id}`,
      type: this.getPanelInputConfigurationType(inputConfigurationForm),
      command: {
        type: PanelCommandType.ACTION,
        actionId: '',
      },
      triggersOn: [KeyEvent.PRESSED],
    }
  }

  private createEmptyDisplayPanelConfiguration(inputConfigurationForm: FormGroup): PanelInputConfiguration {
    const id: string = inputConfigurationForm.get(ID_CONTROL_NAME)?.value ?? 'invalid-input-configuration-id'
    return {
      id: `${MODIFIER_ID_DELIMITER}${id}`,
      type: this.getPanelInputConfigurationType(inputConfigurationForm),
      command: {
        type: PanelCommandType.DISPLAY,
      },
      text: '',
    }
  }

  public updateModifierFormIdForInputConfiguration(modifierForm: FormGroup, selectedModifierIds: string[], inputConfigurationForm: FormGroup): void {
    const id: string | undefined = inputConfigurationForm.get(ID_CONTROL_NAME)?.value
    if (!id) {
      this.logger.data(inputConfigurationForm).warn("Can't update modifier id. No id found on panelInputConfigurationForm")
    }
    if (selectedModifierIds.length === 0) {
      modifierForm.get(ID_CONTROL_NAME)?.setValue(`${MODIFIER_ID_DELIMITER}${id}`)
      return
    }

    modifierForm.get(ID_CONTROL_NAME)?.setValue([...selectedModifierIds, id].join(`${MODIFIER_ID_DELIMITER}`))
  }

  public clearInputConfigurationControls(panelInputConfigurationForm: FormGroup): void {
    panelInputConfigurationForm.removeControl(COMMAND_CONTROL_NAME)
    panelInputConfigurationForm.removeControl(COLOR_CONTROL_NAME)
    panelInputConfigurationForm.removeControl(TRIGGERS_ON_CONTROL_NAME)
    panelInputConfigurationForm.removeControl(TEXT_CONTROL_NAME)
  }

  public clearModifiedInputConfigurations(parentForm: FormGroup, modifiedForms: FormGroup[]): void {
    const inputConfigurations: FormArray = parentForm.get(INPUT_CONFIGURATIONS_CONTROL_NAME) as FormArray
    modifiedForms.forEach(modifiedForm => {
      const modFormId: string | undefined = modifiedForm.get(ID_CONTROL_NAME)?.value
      if (!modFormId) {
        return
      }
      const index: number = inputConfigurations.controls.indexOf(modifiedForm)
      if (index === -1) {
        return
      }
      inputConfigurations.removeAt(index)
    })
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

  public getModifiedPanelInputConfigurationFormsInputConfigurationForm(form: FormGroup, panelInputConfigurationForm: FormGroup): FormGroup[] {
    const panelInputConfigurationId: string = panelInputConfigurationForm.get(ID_CONTROL_NAME)?.value ?? ''
    const inputConfigurationFormArray: FormArray = form.get(INPUT_CONFIGURATIONS_CONTROL_NAME) as FormArray
    return inputConfigurationFormArray.controls
      .map(formGroup => formGroup as FormGroup)
      .filter(formGroup => {
        const id: string = formGroup.get(ID_CONTROL_NAME)?.value
        const separatedId: string[] = id.split(MODIFIER_ID_DELIMITER)
        return separatedId.length > 1 && separatedId.some(idPart => idPart === panelInputConfigurationId)
      })
  }

  public getModifierIdsFromModifiedGroup(modifierForm: FormGroup): string[] {
    const id: string | undefined = modifierForm.get(ID_CONTROL_NAME)?.value
    if (!id) {
      return []
    }
    const separatedIds: string[] = id.split(MODIFIER_ID_DELIMITER)
    separatedIds.splice(separatedIds.length - 1)
    return separatedIds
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

  public getMacroIdFormControl(panelInputConfigurationForm: FormGroup): FormControl {
    return panelInputConfigurationForm.get(COMMAND_CONTROL_NAME)?.get(MACRO_ID_CONTROL_NAME) as FormControl
  }

  public getErrorMessagesForPanelLayoutConfigurationForm(panelLayoutConfigurationForm: FormGroup): string[] {
    return this.getInvalidControls(panelLayoutConfigurationForm).map(this.getErrorMessageForPanelLayoutConfigurationControl.bind(this))
  }

  private getInvalidControls(form: FormGroup | FormArray): AbstractControlWithId[] {
    return Object.entries(form.controls)
      .filter(([, control]) => control && !control.valid)
      .map(([id, control]) => {
        return {
          id,
          control,
        }
      })
  }

  private getErrorMessageForPanelLayoutConfigurationControl(controlWithId: AbstractControlWithId): string {
    switch (controlWithId.id) {
      case NAME_CONTROL_NAME: {
        return $localize`panel-layout-configuration.invalid.name`
      }
      case INPUT_CONFIGURATIONS_CONTROL_NAME: {
        const inputConfigurationsFormArray: FormArray = controlWithId.control as FormArray
        return this.getErrorMessageForInputConfigurationsFormArray(inputConfigurationsFormArray)
      }
      default:
        return controlWithId.id
    }
  }

  private getErrorMessageForInputConfigurationsFormArray(inputConfigurationsFormArray: FormArray): string {
    return this.getInvalidControls(inputConfigurationsFormArray)
      .map((controlWithId: AbstractControlWithId) => {
        const inputConfigurationFormGroup: FormGroup = controlWithId.control as FormGroup
        return this.getErrorMessageForInputConfigurationFormGroup(inputConfigurationFormGroup)
      })
      .join(ERROR_MESSAGE_SEPARATOR)
  }

  private getErrorMessageForInputConfigurationFormGroup(inputConfigurationFormGroup: FormGroup): string {
    return this.getInvalidControls(inputConfigurationFormGroup)
      .map((inputConfigurationControlWithId: AbstractControlWithId) => {
        switch (inputConfigurationControlWithId.id) {
          case ID_CONTROL_NAME: {
            const id: string | undefined = inputConfigurationControlWithId.control.value
            if (id?.startsWith(MODIFIER_ID_DELIMITER)) {
              const inputConfigurationName: string = this.getInputConfigurationNameFromFormGroup(inputConfigurationFormGroup)
              return $localize`${inputConfigurationName}panel-input-configuration.invalid.modifier-id`
            }
            return inputConfigurationControlWithId.id
          }
          case COMMAND_CONTROL_NAME: {
            const commandFormGroup: FormGroup = inputConfigurationControlWithId.control as FormGroup
            return this.getErrorMessageForCommandFormGroup(commandFormGroup, this.getInputConfigurationNameFromFormGroup(inputConfigurationFormGroup))
          }
          default: {
            return inputConfigurationControlWithId.id
          }
        }
      })
      .join(ERROR_MESSAGE_SEPARATOR)
  }

  private getInputConfigurationNameFromFormGroup(formGroup: FormGroup): string {
    const id: string | undefined = formGroup.get(ID_CONTROL_NAME)?.value
    const type: PanelInputType | undefined = formGroup.get(TYPE_CONTROL_NAME)?.value
    if (!id || !type) {
      this.logger.data(formGroup).warn('No id or type found on FormGroup')
      return ''
    }
    if (id.startsWith(MODIFIER_ID_DELIMITER)) {
      return $localize`panel-input-configuration.modifier-prefix${type} ${id.split(MODIFIER_ID_DELIMITER)[1]}`
    }
    return `${type} ${id}`
  }

  private getErrorMessageForCommandFormGroup(commandFormGroup: FormGroup, inputConfigurationName: string): string {
    const errorMessages: string[] = this.getInvalidControls(commandFormGroup).map((commandControlWithId: AbstractControlWithId) => {
      switch (commandControlWithId.id) {
        case ACTION_ID_CONTROL_NAME: {
          return $localize`${inputConfigurationName}panel-layout-configuration.input-configuration.invalid.action`
        }
        case ACTION_ARGUMENTS_CONTROL_NAME: {
          return $localize`${inputConfigurationName}panel-layout-configuration.input-configuration.invalid.action-argument`
        }
        case MODIFIER_ARGUMENTS_CONTROL_NAME: {
          return $localize`${inputConfigurationName}panel-layout-configuration.input-configuration.invalid.modifier`
        }
        default: {
          return commandControlWithId.id
        }
      }
    })
    return errorMessages.join(ERROR_MESSAGE_SEPARATOR)
  }
}
