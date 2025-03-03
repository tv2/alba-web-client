import { MacroStateService } from './macro-state.service'
import { ConnectionStatusObserver } from './connection-status-observer.service'
import { MacroEventObserver } from './macro-event-observer.service'
import { instance, mock, when } from '@typestrong/ts-mockito'
import { of } from 'rxjs'
import { NotificationService } from '../../shared/services/notification.service'
import { MacroHttpService } from '../../shared/services/http/macro-http.service'

describe(MacroStateService.name, () => {
  it('should be created', () => {
    const actionTriggerService: MacroHttpService = mock<MacroHttpService>()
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
