import { ComponentFixture, TestBed } from '@angular/core/testing'
import { ProducerShelfComponent } from './producer-shelf.component'
import { anyString, anything, instance, mock, when } from '@typestrong/ts-mockito'
import { ActionStateService } from '../../../shared/services/action-state.service'
import { TestEntityFactory } from '../../../test/factories/test-entity.factory'
import { Observable } from 'rxjs'
import { Action } from '../../../shared/models/action'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { ShelfConfiguration } from '../../../shared/models/shelf-configuration'
import { RundownEventObserver } from 'src/app/core/services/rundown-event-observer.service'
import { EventSubscription } from '../../../event-system/abstractions/event-observer.service'
import { VirtualKeyboardComponent } from '../../../keyboard/components/virtual-keyboard/virtual-keyboard.component'
import { MockComponents } from 'ng-mocks'
import { ActionPanelsComponent } from '../action-panels/action-panels.component'
import { StaticActionsComponent } from '../static-buttons/static-actions.component'

describe(ProducerShelfComponent.name, () => {
  let component: ProducerShelfComponent
  let fixture: ComponentFixture<ProducerShelfComponent>

  beforeEach(async () => {
    const mockedActionStateService: ActionStateService = mock<ActionStateService>()
    when(mockedActionStateService.subscribeToRundownActions(anyString())).thenResolve({
      subscribe: () => ({
        closed: false,
        unsubscribe: (): void => {
          return
        },
      }),
    } as Observable<Action[]>)

    const mockedConfigurationService: ConfigurationService = mock<ConfigurationService>()
    when(mockedConfigurationService.getShelfConfiguration()).thenReturn(instance(mock<Observable<ShelfConfiguration>>()))

    const mockedRundownEventObserver: RundownEventObserver = mock<RundownEventObserver>()
    when(mockedRundownEventObserver.subscribeToRundownTake(anything())).thenReturn({
      unsubscribe(): void {
        return
      },
    })
    when(mockedRundownEventObserver.subscribeToRundownTake(anything())).thenCall(createEventSubscription)
    when(mockedRundownEventObserver.subscribeToRundownDeactivation(anything())).thenCall(createEventSubscription)
    when(mockedRundownEventObserver.subscribeToRundownActivation(anything())).thenCall(createEventSubscription)
    when(mockedRundownEventObserver.subscribeToRundownReset(anything())).thenCall(createEventSubscription)

    await TestBed.configureTestingModule({
      imports: [ProducerShelfComponent, MockComponents(ActionPanelsComponent, VirtualKeyboardComponent, StaticActionsComponent)],
    }).compileComponents()

    fixture = TestBed.createComponent(ProducerShelfComponent)
    component = fixture.componentInstance

    component.keystrokes = []
    component.keyBindings = []
    component.rundown = TestEntityFactory.createRundown()
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})

function createEventSubscription(): EventSubscription {
  return {
    unsubscribe(): void {
      return
    },
  }
}
