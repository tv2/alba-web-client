import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { HttpResponse } from '../../../shared/services/http/http-response'
import { InewsIngestConfiguration } from '../models/inews-ingest-configuration'
import { HttpErrorService } from '../../../shared/services/http/http-error.service'
import { catchError, map, Observable } from 'rxjs'
import { InewsIngestConfigurationParser } from './inews-ingest-configuration-parser'
import { environment } from '../../../../environments/environment'

@Injectable()
export class InewsIngestConfigurationService {
  constructor(
    private readonly http: HttpClient,
    private readonly httpErrorService: HttpErrorService,
    private readonly inewsIngestConfigurationParser: InewsIngestConfigurationParser
  ) {}

  public getInewsIngestConfiguration(): Observable<InewsIngestConfiguration> {
    return this.http.get<HttpResponse<InewsIngestConfiguration>>(`${environment.apiBaseUrl}/tv2-inews-ingest/configurations`).pipe(
      catchError(error => this.httpErrorService.catchError(error)),
      map(response => this.inewsIngestConfigurationParser.parseInewsIngestConfiguration(response.data))
    )
  }

  public saveInewsIngestConfiguration(inewsIngestConfiguration: InewsIngestConfiguration): Observable<void> {
    return this.http.put<void>(`${environment.apiBaseUrl}/tv2-inews-ingest/configurations`, inewsIngestConfiguration).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }
}
