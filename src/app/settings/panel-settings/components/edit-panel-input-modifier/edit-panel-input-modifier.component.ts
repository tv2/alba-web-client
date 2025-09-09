import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { PanelInputModifier } from '../../models/panel-input-modifier'
import { FormGroup, NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms'
import { TextInputComponent } from '../../../../shared/components/text-input/text-input.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';

@Component({
    selector: 'alba-edit-panel-input-modifier',
    templateUrl: './edit-panel-input-modifier.component.html',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        TextInputComponent,
        ButtonGroupComponent,
        ButtonComponent,
        SpacerComponent,
    ],
})
export class EditPanelInputModifierComponent implements OnInit {
  @Input()
  public panelInputModifier?: PanelInputModifier

  @Output()
  public onSave: EventEmitter<PanelInputModifier> = new EventEmitter()
  @Output()
  public onCancel: EventEmitter<void> = new EventEmitter()

  public form: FormGroup

  public saveButtonTooltip?: string

  constructor(private readonly formBuilder: NonNullableFormBuilder) {}

  public ngOnInit(): void {
    this.form = this.formBuilder.group({
      id: this.formBuilder.control(this.panelInputModifier?.id),
      name: this.formBuilder.control(this.panelInputModifier?.name, Validators.required),
    })

    this.updateSaveButtonTooltip()
    this.form.valueChanges.subscribe(() => this.updateSaveButtonTooltip())
  }

  public save(): void {
    if (!this.form.valid) {
      return
    }
    this.onSave.emit({
      ...this.form.value,
      id: undefined,
    })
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
        return $localize`edit-panel-input-modifier.name.label`
      default:
        return controlId
    }
  }
}
