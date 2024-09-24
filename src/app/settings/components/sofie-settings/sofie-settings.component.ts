import { Component } from '@angular/core'
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser'
import { environment } from '../../../../environments/environment'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { DialogService } from '../../../shared/services/dialog.service'
import { NotificationService } from '../../../shared/services/notification.service'
import {
  DialogColorScheme,
  DialogSeverity
} from '../../../shared/components/confirmation-dialog/confirmation-dialog.component'

@Component({
  selector: 'sofie-sofie-settings',
  templateUrl: './sofie-settings.component.html',
  styleUrls: ['./sofie-settings.component.scss']
})
export class SofieSettingsComponent {
  public readonly sofieSettingsUrl: SafeResourceUrl

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly dialogService: DialogService,
    private readonly notificationService: NotificationService,
    domSanitizer: DomSanitizer
  ) {
    this.sofieSettingsUrl = domSanitizer.bypassSecurityTrustResourceUrl(`${environment.sofieBaseUrl}/settings/?admin=1`)
  }

  protected showClearCacheConfirmModal(): void {
    this.dialogService.createConfirmDialog(
      $localize`global.confirmation.label`,
      $localize`clear-cache.clear.confirmation`,
      $localize`global.clear.label`,
      () => this.clearConfigurationCache(),
      DialogColorScheme.LIGHT,
      DialogSeverity.INFO
    )
  }

  protected clearConfigurationCache(): void {
    this.configurationService.clearConfigurationCache().subscribe(() => {
      // Note: This functionality is only until we control the entire settings page, so there should be no need for translation.
      this.notificationService.createInfoNotification('The configuration cache was cleared')
    })
  }
}
