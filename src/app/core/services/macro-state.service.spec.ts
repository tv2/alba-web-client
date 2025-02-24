import { MacroStateService } from './macro-state.service'
import { MacroService } from '../../shared/abstractions/macro.service'
import { ConnectionStatusObserver } from './connection-status-observer.service'
import { MacroEventObserver } from './macro-event-observer.service'
import { instance, mock, when } from '@typestrong/ts-mockito'
import { of } from 'rxjs'
import { NotificationService } from '../../shared/services/notification.service'

describe(MacroStateService.name, () => {
  it('should be created', () => {
    const actionTriggerService: MacroService = mock<MacroService>()
    when(actionTriggerService.getMacros()).thenReturn(of([]))

    const connectionStatusObserver: ConnectionStatusObserver = mock(ConnectionStatusObserver)
    const actionTriggerEventObserver: MacroEventObserver = mock(MacroEventObserver)
    const testee: MacroStateService = new MacroStateService(
      instance(actionTriggerService),
      instance(connectionStatusObserver),
      instance(mock(NotificationService)),
      instance(actionTriggerEventObserver)
    )

    expect(testee).toBeTruthy()
  })
})
