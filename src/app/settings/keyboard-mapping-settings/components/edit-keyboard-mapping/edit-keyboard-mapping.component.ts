import { Component, EventEmitter, Input, OnInit, Output, ViewChild, ElementRef, OnDestroy } from '@angular/core'
import { KeyBinding } from 'src/app/keyboard/value-objects/key-binding'
import { FormControl, FormGroup, NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms'
import { KeyEventType } from '../../../../keyboard/value-objects/key-event-type'
import { Tv2PartAction } from '../../../../shared/models/tv2-action'
import { SelectOption } from '../../../../shared/models/select-option'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { TriggerType } from '../../../../shared/enums/trigger-type'
import { ActionKeyboardMapping, KeyboardMapping, KeyboardMappingType, MacroKeyboardMapping } from '../../model/keyboard-mapping'
import { Macro } from '../../../../shared/models/macro'
import { RowComponent } from '../../../../shared/components/row/row.component'
import { TextInputComponent } from '../../../../shared/components/text-input/text-input.component'
import { IconButtonComponent } from '../../../../shared/components/icon-button/icon-button.component'

import { KeyboardInputComponent } from '../../../../shared/components/keyboard-input/keyboard-input.component'
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component'
import { VirtualKeyboardComponent } from '../../../../keyboard/components/virtual-keyboard/virtual-keyboard.component'
import { ColorPickerComponent } from '../../../../shared/components/color-picker/color-picker.component'
import { SelectComponent } from '../../../../shared/components/select/select.component'
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component'
import { ButtonComponent } from '../../../../shared/components/button/button.component'
import { ActionPickerComponent } from '../../../../shared/components/action-picker/action-picker.component'
import { MacroPickerComponent } from '../../../../shared/components/macro-picker/macro-picker.component'

const KEYBOARD_ACTION_CONTROL_ID: string = 'actionId'
const KEYBOARD_ACTION_ARGUMENTS_CONTROL_ID: string = 'actionArguments'
const KEYBOARD_MACRO_CONTROL_ID: string = 'macroId'
const KEYBOARD_KEYS_CONTROL_ID: string = 'keys'
const KEYBOARD_TRIGGER_ON_CONTROL_ID: string = 'triggerOn'
const KEYBOARD_TRIGGER_TYPE_CONTROL_ID: string = 'type'
const KEYBOARD_DATA_CONTROL_ID: string = 'data'

export interface EditKeyboardMappingResponse {
  keyboardMapping: KeyboardMapping
  shouldClose: boolean
}

@Component({
  selector: 'alba-edit-keyboard-mapping',
  templateUrl: './edit-keyboard-mapping.component.html',
  styleUrls: ['./edit-keyboard-mapping.component.scss'],
  imports: [
    RowComponent,
    ReactiveFormsModule,
    TextInputComponent,
    IconButtonComponent,
    KeyboardInputComponent,
    SpacerComponent,
    VirtualKeyboardComponent,
    ColorPickerComponent,
    SelectComponent,
    ButtonGroupComponent,
    ButtonComponent,
    ActionPickerComponent,
    MacroPickerComponent,
  ],
})
export class EditKeyboardMappingComponent implements OnInit, OnDestroy {
  @Input() public keyboardMapping?: KeyboardMapping

  @Output() public onSave: EventEmitter<EditKeyboardMappingResponse> = new EventEmitter()
  @Output() public onCancel: EventEmitter<void> = new EventEmitter()

  @ViewChild('floatingKeyboard', { static: false })
  private readonly floatingKeyboardElement?: ElementRef<HTMLDivElement>

  public isKeyboardVisible: boolean = false
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  public keystrokes: string[] = []
  public keyBindings: KeyBinding[] = []

  public triggerForm: FormGroup
  public triggerDataForm: FormGroup

  public triggerOnOptions: SelectOption<KeyEventType>[] = []

  protected keyboardMappingTypeBeingSelected: KeyboardMappingType = KeyboardMappingType.ACTION
  protected readonly KeyboardMappingType = KeyboardMappingType

  private clickOutsideListener?: () => void

  constructor(private readonly formBuilder: NonNullableFormBuilder) {}

  public ngOnInit(): void {
    this.initializeForms()
    this.setupTriggerOnOptions()
  }

  private initializeForms(): void {
    this.triggerDataForm = this.formBuilder.group({
      label: this.formBuilder.control<string>(this.keyboardMapping?.trigger.data.label ?? ''),
      keys: this.formBuilder.control<string[] | undefined>(this.keyboardMapping?.trigger.data.keys, [Validators.required]),
      overrideColor: this.formBuilder.control<string>(this.keyboardMapping?.trigger.data.overrideColor ?? ''),
      triggerOn: this.formBuilder.control<KeyEventType>(this.keyboardMapping?.trigger.data.triggerOn ?? KeyEventType.RELEASED, [Validators.required]),
      mappedToKeys: this.formBuilder.control<string[]>(this.keyboardMapping?.trigger.data.mappedToKeys ?? []),
    })

    switch (this.keyboardMapping?.type) {
      case KeyboardMappingType.ACTION: {
        this.keyboardMappingTypeBeingSelected = KeyboardMappingType.ACTION
        this.setupActionTriggerKeyboardForm(this.keyboardMapping)
        break
      }
      case KeyboardMappingType.MACRO: {
        this.keyboardMappingTypeBeingSelected = KeyboardMappingType.MACRO
        this.setMacroTriggerKeyboardForm(this.keyboardMapping)
        break
      }
      default: {
        this.setupActionTriggerKeyboardForm()
        break
      }
    }
  }

  private setupActionTriggerKeyboardForm(actionTriggerKeyboardMapping?: ActionKeyboardMapping): void {
    this.triggerForm = this.formBuilder.group({
      actionId: [actionTriggerKeyboardMapping?.action.id, [Validators.required]],
      actionArguments: actionTriggerKeyboardMapping?.trigger?.actionArguments ?? '',
      data: this.triggerDataForm,
      type: this.formBuilder.control(TriggerType.ACTION),
    })
  }

  private setMacroTriggerKeyboardForm(macroTriggerKeyboardMapping: MacroKeyboardMapping): void {
    this.triggerForm = this.formBuilder.group({
      macroId: [macroTriggerKeyboardMapping.macro.id, [Validators.required]],
      data: this.triggerDataForm,
      type: this.formBuilder.control(TriggerType.MACRO),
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
    if (this.isKeyboardVisible) {
      this.addClickOutsideListener()
    } else {
      this.removeClickOutsideListener()
    }
  }

  private addClickOutsideListener(): void {
    this.removeClickOutsideListener() // Remove any existing listener
    this.clickOutsideListener = (): void => {
      document.addEventListener('click', this.handleClickOutside.bind(this), { once: true })
    }
    // Use setTimeout to avoid immediate triggering on the toggle click
    setTimeout(() => {
      if (this.clickOutsideListener) {
        this.clickOutsideListener()
      }
    })
  }

  private removeClickOutsideListener(): void {
    if (this.clickOutsideListener) {
      document.removeEventListener('click', this.clickOutsideListener)
      this.clickOutsideListener = undefined
    }
  }

  private handleClickOutside(event: Event): void {
    if (this.floatingKeyboardElement && !this.floatingKeyboardElement.nativeElement.contains(event.target as Node)) {
      this.isKeyboardVisible = false
      this.removeClickOutsideListener()
    } else {
      // If clicked inside, re-add the listener
      this.addClickOutsideListener()
    }
  }
  public updateKeys($keys: string[]): void {
    const currentValue: string[] = this.triggerDataForm.get('keys')?.value ?? []

    $keys.forEach(item => {
      if (!currentValue.includes(item)) {
        this.triggerDataForm.get('keys')?.setValue([...currentValue, item])
      }
    })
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
    switch (this.keyboardMappingTypeBeingSelected) {
      case KeyboardMappingType.ACTION: {
        return {
          type: KeyboardMappingType.ACTION,
          action: {} as Tv2PartAction,
          trigger: {
            ...this.keyboardMapping?.trigger,
            ...this.triggerForm.getRawValue(),
          },
        }
      }
      case KeyboardMappingType.MACRO: {
        return {
          type: KeyboardMappingType.MACRO,
          macro: {} as Macro,
          trigger: {
            ...this.keyboardMapping?.trigger,
            ...this.triggerForm.getRawValue(),
          },
        }
      }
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
      default:
        return controlId
    }
  }

  public switchToSelectAction(): void {
    this.keyboardMappingTypeBeingSelected = KeyboardMappingType.ACTION

    this.triggerForm.removeControl(KEYBOARD_MACRO_CONTROL_ID)
    this.triggerForm.setControl(KEYBOARD_ACTION_CONTROL_ID, this.formBuilder.control('', Validators.required))
    this.triggerForm.setControl(KEYBOARD_ACTION_ARGUMENTS_CONTROL_ID, this.formBuilder.control(''))
    this.triggerForm.get(KEYBOARD_TRIGGER_TYPE_CONTROL_ID)?.setValue(TriggerType.ACTION)
  }

  public switchToSelectMacro(): void {
    this.keyboardMappingTypeBeingSelected = KeyboardMappingType.MACRO

    this.triggerForm.removeControl(KEYBOARD_ACTION_CONTROL_ID)
    this.triggerForm.removeControl(KEYBOARD_ACTION_ARGUMENTS_CONTROL_ID)
    this.triggerForm.setControl(KEYBOARD_MACRO_CONTROL_ID, this.formBuilder.control('', Validators.required))
    this.triggerForm.get(KEYBOARD_TRIGGER_TYPE_CONTROL_ID)?.setValue(TriggerType.MACRO)
  }

  public getActionIdFormControl(): FormControl {
    return this.triggerForm.get(KEYBOARD_ACTION_CONTROL_ID) as FormControl
  }

  public getActionArgumentsFormControl(): FormControl {
    return this.triggerForm.get(KEYBOARD_ACTION_ARGUMENTS_CONTROL_ID) as FormControl
  }

  public getMacroIdFormControl(): FormControl {
    return this.triggerForm.get(KEYBOARD_MACRO_CONTROL_ID) as FormControl
  }

  public ngOnDestroy(): void {
    this.removeClickOutsideListener()
  }
}
