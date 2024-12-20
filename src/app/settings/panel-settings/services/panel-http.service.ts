import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { HttpResponse } from '../../../shared/services/http/http-response'
import { PanelConfiguration } from '../models/panel-configuration'
import { catchError, map, Observable } from 'rxjs'
import { HttpErrorService } from '../../../shared/services/http/http-error.service'
import { PanelConfigurationParser } from './panel-configuration-parser.service'
import { environment } from '../../../../environments/environment'
import { PanelLayoutConfiguration } from '../models/panel-layout-configuration'
import { PanelLayoutConfigurationParser } from './panel-layout-configuration-parser.service'
import { PanelInputModifier } from '../models/panel-input-modifier'
import { PanelInputModifierParser } from './panel-input-modifier-parser.service'

const PANEL_URL: string = `${environment.apiBaseUrl}/panels`

@Injectable()
export class PanelHttpService {
  constructor(
    private readonly http: HttpClient,
    private readonly httpErrorService: HttpErrorService,
    private readonly panelConfigurationParser: PanelConfigurationParser,
    private readonly panelLayoutConfigurationParser: PanelLayoutConfigurationParser,
    private readonly panelInputModifierParser: PanelInputModifierParser
  ) {}

  public getPanelConfigurations(): Observable<PanelConfiguration[]> {
    return this.http.get<HttpResponse<PanelConfiguration[]>>(`${PANEL_URL}/panelConfigurations`).pipe(
      catchError(error => this.httpErrorService.catchError(error)),
      map(response => this.panelConfigurationParser.parsePanelConfigurations(response.data))
    )
  }

  public createPanelConfiguration(panelConfiguration: PanelConfiguration): Observable<void> {
    return this.http.post<void>(`${PANEL_URL}/panelConfigurations`, panelConfiguration).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }

  public updatePanelConfiguration(panelConfiguration: PanelConfiguration): Observable<void> {
    return this.http.put<void>(`${PANEL_URL}/panelConfigurations`, panelConfiguration).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }

  public deletePanelConfiguration(panelConfiguration: PanelConfiguration): Observable<void> {
    return this.http.delete<void>(`${PANEL_URL}/panelConfigurations/${panelConfiguration.id}`).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }

  public getPanelLayoutConfigurations(): Observable<PanelLayoutConfiguration[]> {
    return this.http.get<HttpResponse<PanelLayoutConfiguration[]>>(`${PANEL_URL}/panelLayoutConfigurations`).pipe(
      catchError(error => this.httpErrorService.catchError(error)),
      map(response => this.panelLayoutConfigurationParser.parsePanelLayoutConfigurations(response.data))
    )
  }

  public createPanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): Observable<void> {
    return this.http.post<void>(`${PANEL_URL}/panelLayoutConfigurations`, panelLayoutConfiguration).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }

  public updatePanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): Observable<void> {
    return this.http.put<void>(`${PANEL_URL}/panelLayoutConfigurations`, panelLayoutConfiguration).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }

  public deletePanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): Observable<void> {
    return this.http.delete<void>(`${PANEL_URL}/panelLayoutConfigurations/${panelLayoutConfiguration.id}`).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }

  public getPanelInputModifiers(): Observable<PanelInputModifier[]> {
    return this.http.get<HttpResponse<PanelInputModifier[]>>(`${PANEL_URL}/panelInputModifiers`).pipe(
      catchError(error => this.httpErrorService.catchError(error)),
      map(response => this.panelInputModifierParser.parsePanelInputModifiers(response.data))
    )
  }

  public createPanelInputModifier(panelInputModifier: PanelInputModifier): Observable<void> {
    return this.http.post<void>(`${PANEL_URL}/panelInputModifiers`, panelInputModifier).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }

  public deletePanelInputModifier(panelInputModifier: PanelInputModifier): Observable<void> {
    return this.http.delete<void>(`${PANEL_URL}/panelInputModifiers/${panelInputModifier.id}`).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }
}
