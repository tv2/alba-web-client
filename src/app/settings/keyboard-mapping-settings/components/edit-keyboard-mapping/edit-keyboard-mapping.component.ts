import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { KeyBinding } from 'src/app/keyboard/value-objects/key-binding'
import { ActionArgumentSchemaType } from '../../../../shared/models/action'
import { FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms'
import { KeyEventType } from '../../../../keyboard/value-objects/key-event-type'
import { KeyboardMapping } from '../keyboard-mapping-settings-page/keyboard-mapping-settings-page.component'
import { SelectOption } from '../../../../shared/models/select-option'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { TriggerType } from '../../../../shared/enums/trigger-type'
import { KeyboardShortcutBinding, KeyboardShortcutBindingType } from '../../../../shared/models/keyboard-shortcut-bindings'

const KEYBOARD_ACTION_CONTROL_ID: string = 'actionId'
const KEYBOARD_KEYS_CONTROL_ID: string = 'keys'
const KEYBOARD_TRIGGER_ON_CONTROL_ID: string = 'triggerOn'
const KEYBOARD_ACTION_ARGUMENTS_CONTROL_ID: string = 'actionArguments'
const KEYBOARD_DATA_CONTROL_ID: string = 'data'

export interface EditKeyboardMappingResponse {
  keyboardMapping: KeyboardMapping
  shouldClose: boolean
}

@Component({
  selector: 'sofie-edit-keyboard-mapping',
  templateUrl: './edit-keyboard-mapping.component.html',
  styleUrls: ['./edit-keyboard-mapping.component.scss'],
})
export class EditKeyboardMappingComponent implements OnInit {
  protected readonly ActionArgumentSchemaType = ActionArgumentSchemaType
  @Input() public keyboardMapping?: KeyboardMapping

  @Output() public onSave: EventEmitter<EditKeyboardMappingResponse> = new EventEmitter()
  @Output() public onCancel: EventEmitter<void> = new EventEmitter()

  public isKeyboardVisible = false
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  public keystrokes: string[] = []
  public keyBindings: KeyBinding[] = []

  public triggerForm: FormGroup
  public triggerDataForm: FormGroup

  public triggerOnOptions: SelectOption<KeyEventType>[] = []

  public selectedBinding?: KeyboardShortcutBinding

  constructor(private readonly formBuilder: NonNullableFormBuilder) {}

  public ngOnInit(): void {
    this.initializeForms()
    this.setupTriggerOnOptions()

    if (this.keyboardMapping) {
      this.selectAction(this.keyboardMapping.shortcut!)
    }
  }

  private initializeForms(): void {
    this.triggerDataForm = this.formBuilder.group({
      label: this.formBuilder.control<string>(this.keyboardMapping?.trigger.data.label ?? ''),
      keys: this.formBuilder.control<string[] | undefined>(this.keyboardMapping?.trigger.data.keys, [Validators.required]),
      overrideColor: this.formBuilder.control<string>(this.keyboardMapping?.trigger.data.overrideColor ?? ''),
      triggerOn: this.formBuilder.control<KeyEventType>(this.keyboardMapping?.trigger.data.triggerOn ?? KeyEventType.RELEASED, [Validators.required]),
      mappedToKeys: this.formBuilder.control<string[]>(this.keyboardMapping?.trigger.data.mappedToKeys ?? []),
    })
    this.setActionTriggerForm('')
  }

  private setActionTriggerForm(actionId: string): void {
    this.triggerForm = this.formBuilder.group({
      actionId: [actionId, [Validators.required]],
      data: this.triggerDataForm,
      type: TriggerType.ACTION,
    })
  }

  private setMacroTriggerForm(macroId: string): void {
    this.triggerForm = this.formBuilder.group({
      macroId: [macroId, [Validators.required]],
      data: this.triggerDataForm,
      type: TriggerType.MACRO,
    })
  }

  private setupTriggerOnOptions(): void {
    this.triggerOnOptions = Object.values(KeyEventType).map(keyEventType => {
      return {
        name: keyEventType.toString(),
        value: keyEventType,
      }
    })
  }

  public toggleKeyboardVisibility(): void {
    this.isKeyboardVisible = !this.isKeyboardVisible
  }

  public updateKeys($keys: string[]): void {
    const currentValue: string[] = this.triggerDataForm.get('keys')?.value ?? []

    $keys.forEach(item => {
      if (!currentValue.includes(item)) {
        this.triggerDataForm.get('keys')?.setValue([...currentValue, item])
      }
    })
  }

  public selectAction(action: KeyboardShortcutBinding): void {
    this.selectedBinding = action
    this.setActionTriggerForm(this.selectedBinding.binding.id)
    this.doesSelectedActionHaveActionArguments() ? this.addActionArgumentsFormControl() : this.removeActionArgumentsFormControl()
  }

  public selectMacro(macro: KeyboardShortcutBinding): void {
    this.selectedBinding = macro
    this.setMacroTriggerForm(this.selectedBinding.binding.id)
    this.doesSelectedActionHaveActionArguments() ? this.addActionArgumentsFormControl() : this.removeActionArgumentsFormControl()
  }

  private addActionArgumentsFormControl(): void {
    if (this.keyboardMapping?.trigger.type !== TriggerType.ACTION) {
      return
    }
    this.triggerForm.setControl(KEYBOARD_ACTION_ARGUMENTS_CONTROL_ID, this.formBuilder.control(this.keyboardMapping?.trigger.actionArguments, Validators.required))
  }

  private removeActionArgumentsFormControl(): void {
    this.triggerForm.removeControl(KEYBOARD_ACTION_ARGUMENTS_CONTROL_ID)
  }

  public doesSelectedActionHaveActionArguments(): boolean {
    if (this.selectedBinding?.bindingType !== KeyboardShortcutBindingType.ACTION_BINDING) {
      return false
    }
    return !!this.selectedBinding?.binding.argument
  }

  public getSelectedActionArgumentType(): ActionArgumentSchemaType | undefined {
    if (this.selectedBinding?.bindingType !== KeyboardShortcutBindingType.ACTION_BINDING) {
      return
    }
    if (!this.selectedBinding?.binding.argument) {
      return
    }
    return this.selectedBinding.binding.argument.type
  }

  public saveAndRemainOpen(): void {
    const editKeyboardMappingResponse: EditKeyboardMappingResponse = {
      keyboardMapping: this.createEditKeyboardMapping(),
      shouldClose: false,
    }

    this.onSave.emit(editKeyboardMappingResponse)
  }

  public saveAndClose(): void {
    const editKeyboardMappingResponse: EditKeyboardMappingResponse = {
      keyboardMapping: this.createEditKeyboardMapping(),
      shouldClose: true,
    }

    this.onSave.emit(editKeyboardMappingResponse)
  }

  private createEditKeyboardMapping(): KeyboardMapping {
    return {
      shortcut: {} as KeyboardShortcutBinding,
      trigger: {
        ...this.keyboardMapping?.trigger,
        ...this.triggerForm.getRawValue(),
      },
    }
  }

  public cancel(): void {
    this.onCancel.emit()
  }

  public get invalidControlsErrorMessage(): string | undefined {
    const invalidControlsLabels: string[] = this.findInvalidControlsLabels()
    if (invalidControlsLabels.length > 0) {
      return $localize`common.form-required-field.button-tooltip` + ` ${invalidControlsLabels.join(', ')}`
    } else {
      return undefined
    }
  }

  private findInvalidControlsLabels(): string[] {
    return Object.entries({ ...this.triggerForm.controls, ...this.triggerDataForm.controls })
      .filter(([controlId, control]) => !control.valid && controlId !== KEYBOARD_DATA_CONTROL_ID)
      .map(([controlId]) => this.translateControl(controlId))
  }

  private translateControl(controlId: string): string {
    switch (controlId) {
      case KEYBOARD_TRIGGER_ON_CONTROL_ID:
        return $localize`triggers.trigger-on.label`
      case KEYBOARD_KEYS_CONTROL_ID:
        return $localize`triggers.shortcut.label`
      case KEYBOARD_ACTION_CONTROL_ID:
        return $localize`triggers.action.label`
      case KEYBOARD_ACTION_ARGUMENTS_CONTROL_ID:
        if (this.selectedBinding?.bindingType !== KeyboardShortcutBindingType.ACTION_BINDING) {
          return ''
        }

        return this.selectedBinding?.binding.argument?.name!
      default:
        return controlId
    }
  }

  public get selectedActionErrorMessage(): string {
    if (this.selectedBinding?.bindingType !== KeyboardShortcutBindingType.ACTION_BINDING) {
      return ''
    }

    return $localize`${this.selectedBinding?.binding.argument?.name} action-selector.action-arguments.error`
  }

  public getSelectedDescription(): string {
    if (this.selectedBinding?.bindingType !== KeyboardShortcutBindingType.ACTION_BINDING) {
      return ''
    }
    return this.selectedBinding?.binding.description ?? ''
  }

  public getSelectedArgumentName(): string {
    if (this.selectedBinding?.bindingType !== KeyboardShortcutBindingType.ACTION_BINDING) {
      return ''
    }
    return this.selectedBinding?.binding.argument?.name ?? ''
  }

  public getSelectedArgumentDescription(): string {
    if (this.selectedBinding?.bindingType !== KeyboardShortcutBindingType.ACTION_BINDING) {
      return ''
    }
    return this.selectedBinding?.binding.argument?.description ?? ''
  }
}
