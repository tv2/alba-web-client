import { Injectable } from '@angular/core'
import { BehaviorSubject, Observable } from 'rxjs'
import { Macro } from '../../shared/models/macro'
import { ConnectionStatusObserver } from './connection-status-observer.service'
import { MacroEventObserver } from './macro-event-observer.service'
import { MacroCreatedEvent, MacroDeletedEvent, MacroUpdatedEvent } from '../models/macro-event'
import { NotificationService } from '../../shared/services/notification.service'
import { MacroHttpService } from '../../shared/services/http/macro-http.service'

@Injectable()
export class MacroStateService {
  private readonly macrosSubject: BehaviorSubject<Macro[]> = new BehaviorSubject<Macro[]>([])

  constructor(
    private readonly macroHttpService: MacroHttpService,
    private readonly connectionStatusObserver: ConnectionStatusObserver,
    private readonly notificationService: NotificationService,
    private readonly macroEventObserver: MacroEventObserver
  ) {
    this.connectionStatusObserver.subscribeToReconnect(() => this.resetMacros())
    this.resetMacros()
    this.subscribeToMacroEvents()
  }

  private resetMacros(): void {
    this.macroHttpService.getMacros().subscribe(macros => this.macrosSubject.next(macros))
  }

  private subscribeToMacroEvents(): void {
    this.macroEventObserver.subscribeToMacroCreated((macroCreatedEvent: MacroCreatedEvent) => this.createMacroFromEvent(macroCreatedEvent))
    this.macroEventObserver.subscribeToMacroUpdated((macroUpdatedEvent: MacroUpdatedEvent) => this.updateMacroFromEvent(macroUpdatedEvent))
    this.macroEventObserver.subscribeToMacroDeleted((macroDeletedEvent: MacroDeletedEvent) => this.removeMacroFromEvent(macroDeletedEvent))
  }

  private updateMacroFromEvent(macroUpdatedEvent: MacroUpdatedEvent): void {
    const macros: Macro[] = this.macrosSubject.value
    const index: number = macros.findIndex(macro => macro.id === macroUpdatedEvent.macro.id)
    if (index === -1) {
      this.notificationService.createErrorNotification($localize`macros.update.error`)
      return
    }
    macros[index] = macroUpdatedEvent.macro
    this.macrosSubject.next(macros)
  }

  private removeMacroFromEvent(macroDeletedEvent: MacroDeletedEvent): void {
    this.removeMacroSubject(macroDeletedEvent.macroId)
  }

  private removeMacroSubject(macroId: string): void {
    const macros: Macro[] = this.macrosSubject.value
    const index: number = macros.findIndex(macro => macro.id === macroId)
    if (index === -1) {
      // Macro is already deleted from the state.
      return
    }
    macros.splice(index, 1)
    this.macrosSubject.next(macros)
  }

  public deleteMacro(macro: Macro): void {
    this.macroHttpService.deleteMacro(macro.id).subscribe(() => this.notificationService.createInfoNotification($localize`macro.deleted.message "${macro.name}"`))
    this.removeMacroSubject(macro.id)
  }

  private createMacroFromEvent(macroCreatedEvent: MacroCreatedEvent): void {
    const macros: Macro[] = [...this.macrosSubject.value, macroCreatedEvent.macro]
    this.macrosSubject.next(macros)
  }

  public getMacroObservable(): Observable<Macro[]> {
    return this.macrosSubject.asObservable()
  }

  public createMacro(macro: Macro): void {
    this.macroHttpService.createMacro(macro).subscribe(() => this.notificationService.createInfoNotification($localize`macro.created.message "${macro.name}"`))
  }

  public updateMacro(macro: Macro): void {
    this.macroHttpService.updateMacro(macro).subscribe(() => this.notificationService.createInfoNotification($localize`macro.updated.message "${macro.name}"`))
  }
}
