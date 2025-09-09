import { Component, EventEmitter, Input, Output } from '@angular/core'
import { NotificationService } from '../../services/notification.service'
import { DialogService } from '../../services/dialog.service'
import { DialogColorScheme, DialogSeverity } from '../confirmation-dialog/confirmation-dialog.component'
import { ButtonComponent } from '../button/button.component';

@Component({
    selector: 'alba-json-import-button',
    templateUrl: './json-import-button.component.html',
    styleUrls: ['./json-import-button.component.scss'],
    standalone: true,
    imports: [ButtonComponent],
})
export class JsonImportButtonComponent<T> {
  @Input() public validator: (data: T) => boolean
  @Input() public infoMessage?: string
  @Output() public onUpload: EventEmitter<T> = new EventEmitter()

  constructor(
    private readonly notificationService: NotificationService,
    private readonly dialogService: DialogService
  ) {}

  public onFileSelected(inputElement: HTMLInputElement): void {
    const files: FileList | null = inputElement.files
    if (!files || files.length <= 0) {
      this.notificationService.createWarningNotification($localize`json-import-button.import-warning`, $localize`json-import-button.import-warning.no-file.message`)
      return
    }

    const fileReader: FileReader = new FileReader()
    fileReader.onload = (): void => {
      const arrayBuffer: ArrayBuffer = fileReader.result as ArrayBuffer
      if (!arrayBuffer) {
        return
      }

      const jsonData: T = JSON.parse(new TextDecoder().decode(arrayBuffer))
      if (!!this.validator && !this.validator(jsonData)) {
        this.notificationService.createErrorNotification($localize`json-import-button.import-warning`, $localize`json-import-button.import-warning.validation.message`)
        return
      }
      this.onUpload.emit(jsonData)
    }
    fileReader.readAsArrayBuffer(files[0])
    inputElement.value = ''
  }

  public openFileUpload(fileUpload: HTMLInputElement): void {
    if (!this.infoMessage) {
      fileUpload.click()
      return
    }
    this.dialogService.createConfirmDialog($localize`global.info.label`, this.infoMessage, $localize`global.i-understand.label`, () => fileUpload.click(), DialogColorScheme.LIGHT, DialogSeverity.INFO)
  }
}
