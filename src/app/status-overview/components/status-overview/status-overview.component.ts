import { Component } from '@angular/core'
import { environment } from '../../../../environments/environment'
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser'

@Component({
  selector: 'sofie-status-overview-overview',
  templateUrl: './status-overview.component.html',
  styleUrls: ['./status-overview.component.scss'],
})
export class StatusOverviewComponent {
  public readonly sofieStatusOverviewUrl: SafeResourceUrl

  constructor(domSanitizer: DomSanitizer) {
    this.sofieStatusOverviewUrl = domSanitizer.bypassSecurityTrustResourceUrl(`${environment.sofieBaseUrl}/status/system?admin=1`)
  }
}
