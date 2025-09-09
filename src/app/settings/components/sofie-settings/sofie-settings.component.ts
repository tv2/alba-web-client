import { Component } from '@angular/core'
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser'
import { environment } from '../../../../environments/environment'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { DialogService } from '../../../shared/services/dialog.service'
import { NotificationService } from '../../../shared/services/notification.service'
import { DialogColorScheme, DialogSeverity } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
    templateUrl: './sofie-settings.component.html',
    styleUrls: ['./sofie-settings.component.scss'],
    standalone: true,
    imports: [ButtonComponent],
})
export class SofieSettingsComponent {
  public readonly sofieCoreSettingsUrl: SafeResourceUrl

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly dialogService: DialogService,
    private readonly notificationService: NotificationService,
    domSanitizer: DomSanitizer
  ) {
    this.sofieCoreSettingsUrl = domSanitizer.bypassSecurityTrustResourceUrl(`${environment.sofieCoreBaseUrl}/settings/?admin=1`)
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
      this.notificationService.createInfoNotification($localize`sofie-settings-buttons.clear-cache.success`)
    })
  }
}
