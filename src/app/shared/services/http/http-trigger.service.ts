import { Injectable } from '@angular/core'
import { catchError, map, Observable } from 'rxjs'
import { TriggerService } from '../../abstractions/trigger.service'
import { Trigger } from '../../models/trigger'
import { HttpClient } from '@angular/common/http'
import { environment } from '../../../../environments/environment'
import { TriggerParser } from '../../abstractions/trigger-parser.service'
import { HttpErrorService } from './http-error.service'
import { HttpResponse } from './http-response'

const TRIGGER_URL: string = `${environment.apiBaseUrl}/triggers`

@Injectable()
export class HttpTriggerService extends TriggerService {
  constructor(
    private readonly http: HttpClient,
    private readonly httpErrorService: HttpErrorService,
    private readonly actionTriggerParser: TriggerParser
  ) {
    super()
  }

  public getTriggers(): Observable<Trigger[]> {
    return this.http.get<HttpResponse<Trigger[]>>(`${TRIGGER_URL}`).pipe(
      catchError(error => this.httpErrorService.catchError(error)),
      map(response => this.actionTriggerParser.parseTriggers(response.data))
    )
  }

  public createTrigger(trigger: Trigger): Observable<void> {
    return this.http.post<void>(`${TRIGGER_URL}`, trigger)
  }

  public updateTrigger(trigger: Trigger): Observable<void> {
    return this.http.put<void>(`${TRIGGER_URL}`, trigger)
  }

  public deleteTrigger(triggerId: string): Observable<void> {
    return this.http.delete<void>(`${TRIGGER_URL}/${triggerId}`)
  }
}
