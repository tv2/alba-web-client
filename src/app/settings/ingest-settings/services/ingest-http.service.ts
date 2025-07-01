import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { HttpResponse } from '../../../shared/services/http/http-response'
import { InewsIngestConfiguration } from '../models/inews-ingest-configuration'
import { HttpErrorService } from '../../../shared/services/http/http-error.service'
import { catchError, map, Observable } from 'rxjs'
import { IngestParser } from './ingest-parser.service'
import { environment } from '../../../../environments/environment'
import { IngestHealthStatus } from '../models/ingest-health-status'

@Injectable()
export class IngestHttpService {
  constructor(
    private readonly http: HttpClient,
    private readonly httpErrorService: HttpErrorService,
    private readonly inewsIngestConfigurationParser: IngestParser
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

  public getIngestHealthStatus(): Observable<IngestHealthStatus> {
    return this.http.get<HttpResponse<IngestHealthStatus>>(`${environment.apiBaseUrl}/ingest/status`).pipe(
      catchError(error => this.httpErrorService.catchError(error)),
      map(response => this.inewsIngestConfigurationParser.parseIngestHealthStatus(response.data))
    )
  }
}
