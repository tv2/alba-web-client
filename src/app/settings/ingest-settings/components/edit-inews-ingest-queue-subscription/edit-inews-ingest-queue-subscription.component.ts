import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { InewsIngestQueueSubscription } from '../../models/inews-ingest-queue-subscription'
import { FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms'

const QUEUE_ID_CONTROL_NAME: string = 'queueId'

@Component({
  selector: 'alba-edit-inews-ingest-queue-subscription',
  templateUrl: './edit-inews-ingest-queue-subscription.component.html',
  styleUrls: ['./edit-inews-ingest-queue-subscription.component.scss'],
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
      queueId: this.formBuilder.control(this.inewsIngestQueueSubscription?.queueId ?? '', Validators.required),
      isDisabled: this.formBuilder.control(this.inewsIngestQueueSubscription?.isDisabled ?? false),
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
    } else {
      return undefined
    }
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
