import { Component, OnDestroy, OnInit } from '@angular/core'
import { ConnectionErrorService } from './shared/services/connection-error.service'
import { SystemInformationService } from './shared/services/system-information.service'
import { TitleService } from './core/services/title-service'
import { RouterOutlet } from '@angular/router';

export const PRODUCT_NAME: string = 'Alba'

@Component({
    selector: 'alba-root',
    templateUrl: './app.component.html',
    styleUrls: ['app.component.scss'],
    standalone: true,
    imports: [RouterOutlet],
})
export class AppComponent implements OnInit, OnDestroy {
  constructor(
    private readonly connectionErrorService: ConnectionErrorService,
    private readonly systemInformationService: SystemInformationService,
    private readonly titleService: TitleService
  ) {}

  public ngOnInit(): void {
    this.systemInformationService.getSystemInformation().subscribe(systemInformation => this.titleService.setTitle(this.generateTitle(systemInformation.name)))
  }

  private generateTitle(systemName: string): string {
    return systemName ? `${PRODUCT_NAME} - ${systemName}` : PRODUCT_NAME
  }

  public ngOnDestroy(): void {
    this.connectionErrorService.ngOnDestroy()
  }
}
