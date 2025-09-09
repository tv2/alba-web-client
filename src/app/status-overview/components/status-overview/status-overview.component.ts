import { Component } from '@angular/core'
import { environment } from '../../../../environments/environment'
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser'
import { HeaderComponent } from '../../../shared/components/header/header.component';

@Component({
    selector: 'alba-status-overview-overview',
    templateUrl: './status-overview.component.html',
    styleUrls: ['./status-overview.component.scss'],
    standalone: true,
    imports: [HeaderComponent],
})
export class StatusOverviewComponent {
  public readonly sofieCoreStatusOverviewUrl: SafeResourceUrl

  constructor(domSanitizer: DomSanitizer) {
    this.sofieCoreStatusOverviewUrl = domSanitizer.bypassSecurityTrustResourceUrl(`${environment.sofieCoreBaseUrl}/status/system?admin=1`)
  }
}
