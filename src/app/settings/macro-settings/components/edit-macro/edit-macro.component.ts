import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { Macro, Operation, OperationType } from '../../../../shared/models/macro'
import { AbstractControl, FormArray, FormControl, FormGroup, NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { TextInputComponent } from '../../../../shared/components/text-input/text-input.component';
import { NgFor, NgTemplateOutlet } from '@angular/common';
import { IconButtonComponent } from '../../../../shared/components/icon-button/icon-button.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';
import { ActionPickerComponent } from '../../../../shared/components/action-picker/action-picker.component';
import { NumberInputComponent } from '../../../../shared/components/number-input/number-input.component';

interface AbstractControlWithId {
  id: string
  control: AbstractControl
}

const NAME_FORM_CONTROL: string = 'name'
const OPERATIONS_FORM_CONTROL: string = 'operations'
const ACTION_ID_FORM_CONTROL: string = 'actionId'
const ACTION_ARGUMENTS_FORM_CONTROL: string = 'actionArguments'

@Component({
    selector: 'alba-edit-macro',
    templateUrl: './edit-macro.component.html',
    styleUrls: ['./edit-macro.component.scss'],
    standalone: true,
    imports: [
        ReactiveFormsModule,
        TextInputComponent,
        NgFor,
        NgTemplateOutlet,
        IconButtonComponent,
        ButtonGroupComponent,
        ButtonComponent,
        SpacerComponent,
        ActionPickerComponent,
        NumberInputComponent,
    ],
})
export class EditMacroComponent implements OnInit {
  @Input() public macro?: Macro

  @Output() public onSave: EventEmitter<Macro> = new EventEmitter()
  @Output() public onCancel: EventEmitter<void> = new EventEmitter()

  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  public form: FormGroup
  public saveButtonTooltip: string | undefined

  public operationForms: FormGroup[] = []

  constructor(private readonly formBuilder: NonNullableFormBuilder) {}

  public ngOnInit(): void {
    this.form = this.formBuilder.group({
      id: this.formBuilder.control(this.macro?.id ?? ''),
      name: this.formBuilder.control(this.macro?.name ?? '', Validators.required),
      operations: this.formBuilder.array(this.createOperationFormGroups(), Validators.required),
    })

    this.updateSaveButtonTooltip()
    this.form.valueChanges.subscribe(() => this.updateSaveButtonTooltip())
  }

  private createOperationFormGroups(): FormGroup[] {
    if (!this.macro) {
      return []
    }
    this.operationForms = this.macro.operations.map(operation => this.createActionOperationForm(operation))
    return this.operationForms
  }

  public addOperation(): void {
    const operationForm: FormGroup = this.createActionOperationForm()
    const operationsForm: FormArray = this.form.get(OPERATIONS_FORM_CONTROL) as FormArray
    operationsForm.push(operationForm)
    this.operationForms.push(operationForm)
  }

  private createActionOperationForm(operation?: Operation): FormGroup {
    return this.formBuilder.group({
      type: this.formBuilder.control(OperationType.ACTION, Validators.required),
      actionId: this.formBuilder.control(operation?.actionId, [Validators.required, Validators.min(1)]),
      actionArguments: this.formBuilder.control(operation?.actionArguments),
      delayNextOperationMs: this.formBuilder.control(operation?.delayNextOperationMs ?? 0),
    })
  }

  public moveOperationUp(operationForm: FormGroup): void {
    const index: number = this.operationForms.findIndex(operation => operation === operationForm)
    if (index <= 0) {
      return
    }
    this.moveOperation(operationForm, index, index - 1)
  }

  private moveOperation(operationForm: FormGroup, fromIndex: number, toIndex: number): void {
    this.operationForms.splice(fromIndex, 1)
    this.operationForms.splice(toIndex, 0, operationForm)

    const operations: FormArray = this.form.get(OPERATIONS_FORM_CONTROL) as FormArray
    operations.removeAt(fromIndex)
    operations.insert(toIndex, operationForm)
  }

  public moveOperationDown(operationForm: FormGroup): void {
    const index: number = this.operationForms.findIndex(operation => operation === operationForm)
    if (index < 0 || index >= this.operationForms.length) {
      return
    }
    this.moveOperation(operationForm, index, index + 1)
  }

  public deleteOperation(operationForm: FormGroup): void {
    const index: number = this.operationForms.findIndex(operation => operation === operationForm)
    if (index < 0) {
      return
    }
    this.operationForms.splice(index, 1)

    const operations: FormArray = this.form.get(OPERATIONS_FORM_CONTROL) as FormArray
    operations.removeAt(index)
  }

  public save(): void {
    this.onSave.emit(this.form.value)
  }

  public cancel(): void {
    this.onCancel.emit()
  }

  public getActionIdFormControl(operationFormGroup: FormGroup): FormControl {
    return operationFormGroup.get(ACTION_ID_FORM_CONTROL) as FormControl
  }

  public getActionArgumentsFormControl(operationFormGroup: FormGroup): FormControl {
    return operationFormGroup.get(ACTION_ARGUMENTS_FORM_CONTROL) as FormControl
  }

  private updateSaveButtonTooltip(): void {
    const errorMessages: string[] = this.getErrorMessagesForForm()
    if (errorMessages.length > 0) {
      this.saveButtonTooltip = $localize`common.form-required-field.button-tooltip` + ` ${errorMessages.join(', ')}`
    } else {
      this.saveButtonTooltip = undefined
    }
  }

  private getErrorMessagesForForm(): string[] {
    return this.getInvalidControls(this.form).map(formControl => {
      switch (formControl.id) {
        case NAME_FORM_CONTROL: {
          return $localize`edit-macro.invalid.name.message`
        }
        case OPERATIONS_FORM_CONTROL: {
          const operationsFormArray: FormArray = formControl.control as FormArray
          return this.getErrorMessageOperationsFormArray(operationsFormArray)
        }
        default: {
          return ''
        }
      }
    })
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

  private getErrorMessageOperationsFormArray(operationsFormArray: FormArray): string {
    return this.getInvalidControls(operationsFormArray)
      .map(formGroup => {
        const control: FormGroup = formGroup.control as FormGroup
        return this.getErrorMessageForOperationFormGroup(control)
      })
      .join('; ')
  }

  private getErrorMessageForOperationFormGroup(operationFormGroup: FormGroup): string {
    return this.getInvalidControls(operationFormGroup)
      .map(control => {
        switch (control.id) {
          case ACTION_ID_FORM_CONTROL: {
            return $localize`edit-macro.operation.invalid.action-id.message`
          }
          case ACTION_ARGUMENTS_FORM_CONTROL: {
            return $localize`edit-macro.operation.invalid.action-arguments.message`
          }
          default: {
            return ''
          }
        }
      })
      .join('; ')
  }
}
