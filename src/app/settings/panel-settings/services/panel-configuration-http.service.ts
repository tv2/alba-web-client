import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { HttpResponse } from '../../../shared/services/http/http-response'
import { PanelConfiguration } from '../models/panel-configuration'
import { catchError, map, Observable } from 'rxjs'
import { HttpErrorService } from '../../../shared/services/http/http-error.service'
import { PanelConfigurationParser } from './panel-configuration-parser.service'
import { environment } from '../../../../environments/environment'

const PANEL_URL: string = `${environment.apiBaseUrl}/panels`

@Injectable()
export class PanelConfigurationHttpService {
  constructor(
    private readonly http: HttpClient,
    private readonly httpErrorService: HttpErrorService,
    private readonly panelConfigurationParser: PanelConfigurationParser
  ) {}

  public getPanelConfigurations(): Observable<PanelConfiguration[]> {
    return this.http.get<HttpResponse<PanelConfiguration[]>>(`${PANEL_URL}/panelConfigurations`).pipe(
      catchError(error => this.httpErrorService.catchError(error)),
      map(response => this.panelConfigurationParser.parsePanelConfigurations(response.data))
    )
  }
}
