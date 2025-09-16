import { ComponentFixture, TestBed } from '@angular/core/testing'

import { RundownOverviewComponent } from './rundown-overview.component'
import { instance, mock } from '@typestrong/ts-mockito'
import { RundownService } from '../../../core/abstractions/rundown.service'
import { DialogService } from '../../../shared/services/dialog.service'
import { BasicRundownStateService } from '../../../core/services/basic-rundown-state.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { TestLoggerFactory } from '../../../test/factories/test-logger.factory'
import { RundownTimingService } from '../../../core/services/rundown-timing.service'
import { TitleService } from '../../../core/services/title-service'
import { HeaderComponent } from '../../../shared/components/header/header.component'
import { PageComponent } from '../../../shared/components/page/page.component'
import { NotificationPopupContainerComponent } from '../../../shared/components/notification-popup-container/notification-popup-container.component'
import { TableComponent } from '../../../shared/components/table/table.component'
import { DatePipe, NgIf } from '@angular/common'
import { PulsatingDotComponent } from '../pulsating-dot/pulsating-dot.component'
import { RouterLink } from '@angular/router'
import { ButtonGroupComponent } from '../../../shared/components/button-group/button-group.component'
import { IconButtonComponent } from '../../../shared/components/icon-button/icon-button.component'
import { TimerPipe } from '../../../shared/pipes/timer/timer.pipe'
import { MockComponents, MockPipes } from 'ng-mocks'

describe('RundownOverviewComponent', () => {
  it('should create', async () => {
    const component = await configureTestBed()
    expect(component).toBeTruthy()
  })
})

async function configureTestBed(
  params: { mockedRundownService?: RundownService; mockedDialogService?: DialogService; mockedBasicRundownStateService?: BasicRundownStateService } = {}
): Promise<RundownOverviewComponent> {
  const mockedRundownService = params.mockedRundownService ?? mock<RundownService>()
  const mockedBasicRundownStateService = params.mockedBasicRundownStateService ?? mock<BasicRundownStateService>()
  const mockedDialogService = params.mockedDialogService ?? mock<DialogService>()
  await TestBed.configureTestingModule({
    imports: [
      RundownOverviewComponent,
      NgIf,
      RouterLink,
      MockComponents(HeaderComponent, PageComponent, NotificationPopupContainerComponent, TableComponent, PulsatingDotComponent, ButtonGroupComponent, IconButtonComponent),
      MockPipes(DatePipe, TimerPipe),
    ],
    providers: [
      { provide: BasicRundownStateService, useValue: instance(mockedBasicRundownStateService) },
      { provide: RundownService, useValue: instance(mockedRundownService) },
      { provide: DialogService, useValue: instance(mockedDialogService) },
      { provide: RundownTimingService, useValue: instance(mock<RundownTimingService>()) },
      { provide: Logger, useValue: createLogger() },
      { provide: TitleService, useValue: instance(mock<TitleService>()) },
    ],
  }).compileComponents()

  const fixture: ComponentFixture<RundownOverviewComponent> = TestBed.createComponent(RundownOverviewComponent)
  return fixture.componentInstance
}

function createLogger(): Logger {
  const testLoggerFactory: TestLoggerFactory = new TestLoggerFactory()
  return testLoggerFactory.createLogger()
}
