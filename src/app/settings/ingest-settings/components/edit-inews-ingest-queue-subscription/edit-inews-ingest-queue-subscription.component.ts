import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { InewsIngestQueueSubscription } from '../../models/inews-ingest-queue-subscription'
import { FormGroup, NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms'
import { TextInputComponent } from '../../../../shared/components/text-input/text-input.component';
import { CheckboxComponent } from '../../../../shared/components/checkbox/checkbox.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';

const QUEUE_ID_CONTROL_NAME: string = 'queueId'
const IS_DISABLED_CONTROL_NAME: string = 'isDisabled'

@Component({
    selector: 'alba-edit-inews-ingest-queue-subscription',
    templateUrl: './edit-inews-ingest-queue-subscription.component.html',
    styleUrls: ['./edit-inews-ingest-queue-subscription.component.scss'],
    standalone: true,
    imports: [
        ReactiveFormsModule,
        TextInputComponent,
        CheckboxComponent,
        ButtonGroupComponent,
        ButtonComponent,
        SpacerComponent,
    ],
})
export class EditInewsIngestQueueSubscriptionComponent implements OnInit {
  @Input()
  public inewsIngestQueueSubscription?: InewsIngestQueueSubscription

  @Output()
  public onSave: EventEmitter<InewsIngestQueueSubscription> = new EventEmitter()
  @Output()
  public onCancel: EventEmitter<void> = new EventEmitter()

  public form: FormGroup
  public saveButtonTooltip: string | undefined

  constructor(public readonly formBuilder: NonNullableFormBuilder) {}

  public ngOnInit(): void {
    this.form = this.formBuilder.group({
      [QUEUE_ID_CONTROL_NAME]: this.formBuilder.control(this.inewsIngestQueueSubscription?.queueId ?? '', Validators.required),
      [IS_DISABLED_CONTROL_NAME]: this.formBuilder.control(this.inewsIngestQueueSubscription?.isDisabled ?? false),
    })

    this.updateSaveButtonTooltip()
    this.form.valueChanges.subscribe(() => this.updateSaveButtonTooltip())
  }

  private updateSaveButtonTooltip(): void {
    this.saveButtonTooltip = this.getErrorMessagesForForm()
  }

  private getErrorMessagesForForm(): string | undefined {
    const invalidControlsLabels: string[] = this.findInvalidControlsLabels()
    if (invalidControlsLabels.length > 0) {
      return $localize`common.form-required-field.button-tooltip` + ` ${invalidControlsLabels.join(', ')}`
    }
    return undefined
  }

  private findInvalidControlsLabels(): string[] {
    return Object.entries(this.form.controls)
      .filter(([, control]) => !control.valid)
      .map(([controlId]) => this.translateControl(controlId))
  }

  private translateControl(controlId: string): string {
    switch (controlId) {
      case QUEUE_ID_CONTROL_NAME:
        return $localize`edit-inews-ingest-queue-subscription.queue-id.invalid-message`
      default:
        return controlId
    }
  }

  public save(): void {
    this.onSave.emit(this.form.value)
  }

  public cancel(): void {
    this.onCancel.emit()
  }
}
