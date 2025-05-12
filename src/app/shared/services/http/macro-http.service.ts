import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { HttpResponse } from './http-response'
import { catchError, map, Observable } from 'rxjs'
import { HttpErrorService } from './http-error.service'
import { environment } from '../../../../environments/environment'
import { Macro } from '../../models/macro'
import { MacroParser } from '../../abstractions/macro-parser.service'

const MACROS_URL: string = `${environment.apiBaseUrl}/macros`

@Injectable()
export class MacroHttpService {
  constructor(
    private readonly http: HttpClient,
    private readonly httpErrorService: HttpErrorService,
    private readonly macroParser: MacroParser
  ) {}

  public getMacros(): Observable<Macro[]> {
    return this.http.get<HttpResponse<Macro[]>>(`${MACROS_URL}`).pipe(
      catchError(error => this.httpErrorService.catchError(error)),
      map(response => this.macroParser.parseMacros(response.data))
    )
  }

  public createMacro(macro: Macro): Observable<void> {
    return this.http.post<void>(`${MACROS_URL}`, macro).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }

  public updateMacro(macro: Macro): Observable<void> {
    return this.http.put<void>(`${MACROS_URL}`, macro).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }

  public deleteMacro(macroId: string): Observable<void> {
    return this.http.delete<void>(`${MACROS_URL}/${macroId}`).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }

  public executeMacro(macro: Macro, rundownId: string): Observable<void> {
    return this.http.put<void>(`${MACROS_URL}/execute/${macro.id}/rundowns/${rundownId}`, {}).pipe(catchError(error => this.httpErrorService.catchError(error)))
  }
}
