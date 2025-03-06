import { MacroStateService } from './macro-state.service'
import { ConnectionStatusObserver } from './connection-status-observer.service'
import { MacroEventObserver } from './macro-event-observer.service'
import { instance, mock, when } from '@typestrong/ts-mockito'
import { of } from 'rxjs'
import { NotificationService } from '../../shared/services/notification.service'
import { MacroHttpService } from '../../shared/services/http/macro-http.service'

describe(MacroStateService.name, () => {
  it('should be created', () => {
    const triggerService: MacroHttpService = mock<MacroHttpService>()
    when(triggerService.getMacros()).thenReturn(of([]))

    const connectionStatusObserver: ConnectionStatusObserver = mock(ConnectionStatusObserver)
    const triggerEventObserver: MacroEventObserver = mock(MacroEventObserver)
    const testee: MacroStateService = new MacroStateService(instance(triggerService), instance(connectionStatusObserver), instance(mock(NotificationService)), instance(triggerEventObserver))

    expect(testee).toBeTruthy()
  })
})
