import { Observable } from 'rxjs'
import { Rundown } from '../models/rundown'
import { RundownTakeMode } from '../enums/rundown-take-mode'

export abstract class RundownService {
  public abstract get(rundownId: string): Observable<Rundown>
  public abstract activate(rundownId: string): Observable<void>
  public abstract rehearse(rundownId: string): Observable<void>
  public abstract deactivate(rundownId: string): Observable<void>
  public abstract reset(rundownId: string): Observable<void>
  public abstract takeNext(rundownId: string): Observable<void>
  public abstract setNext(rundownId: string, segmentId: string, partId: string): Observable<void>
  public abstract stopPiece(rundownId: string, pieceId: string): Observable<void>
  public abstract reingest(rundownId: string): Observable<void>
  public abstract delete(rundownId: string): Observable<void>
  public abstract setTakeMode(rundownId: string, takeMode: RundownTakeMode): Observable<void>
}
