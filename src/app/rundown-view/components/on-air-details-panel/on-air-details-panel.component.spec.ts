import { OnAirDetailsPanelComponent } from './on-air-details-panel.component'
import { TestEntityFactory } from '../../../test/factories/test-entity.factory'
import { ComponentFixture, TestBed } from '@angular/core/testing'
import { PartEntityService } from '../../../core/services/models/part-entity.service'
import { instance, mock } from '@typestrong/ts-mockito'
import { TimerPipe } from '../../../shared/pipes/timer/timer.pipe'
import { RundownTimingContextStateService } from '../../../core/services/rundown-timing-context-state.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { RecallModeToggleComponent } from '../toggle-recall-mode-button/recall-mode-toggle.component'
import { MockComponents } from 'ng-mocks'
import { NotificationIconComponent } from '../../../shared/components/notification-icon/notification-icon.component'

describe(OnAirDetailsPanelComponent.name, () => {
  it('should create', async () => {
    const component: OnAirDetailsPanelComponent = await configureTestBed()
    component.rundown = TestEntityFactory.createRundown()
    expect(component).toBeTruthy()
  })
})

async function configureTestBed(): Promise<OnAirDetailsPanelComponent> {
  await TestBed.configureTestingModule({
    imports: [OnAirDetailsPanelComponent, TimerPipe, MockComponents(RecallModeToggleComponent, NotificationIconComponent)],
    providers: [
      { provide: PartEntityService, useValue: instance(mock<PartEntityService>()) },
      { provide: RundownTimingContextStateService, useValue: instance(mock<RundownTimingContextStateService>()) },
      { provide: Logger, useValue: instance(mock<Logger>()) },
    ],
  }).compileComponents()
  const fixture: ComponentFixture<OnAirDetailsPanelComponent> = TestBed.createComponent(OnAirDetailsPanelComponent)
  return fixture.componentInstance
}
