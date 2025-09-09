import { Component, Input } from '@angular/core'
import { FileDownloadService } from '../../abstractions/file-download.service'
import { NotificationService } from '../../services/notification.service'
import { ButtonComponent } from '../button/button.component';

@Component({
    selector: 'alba-json-export-button',
    templateUrl: './json-export-button.component.html',
    standalone: true,
    imports: [ButtonComponent],
})
export class JsonExportButtonComponent {
  @Input() public data: unknown
  @Input() public fileName: string

  constructor(
    private readonly fileDownloadService: FileDownloadService,
    private readonly notificationService: NotificationService
  ) {}

  public exportFile(): void {
    if (!this.data) {
      this.notificationService.createWarningNotification($localize`json-export-button.export-file.warning`, $localize`json-export-button.export-file.warning.no-data-provided.message`)
      return
    }

    if (!this.fileName) {
      this.notificationService.createWarningNotification($localize`json-export-button.export-file.warning`, $localize`json-export-button.export-file.warning.no-filename-provided.message`)
      return
    }

    this.fileDownloadService.downloadJson(this.data, this.fileName)
  }
}
