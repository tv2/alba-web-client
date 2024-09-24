import { ComponentFixture, TestBed } from '@angular/core/testing'

import { SofieSettingsComponent } from './sofie-settings.component'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { DialogService } from '../../../shared/services/dialog.service'
import { NotificationService } from '../../../shared/services/notification.service'
import { instance, mock } from '@typestrong/ts-mockito'

describe('SofieSettingsComponent', () => {
  let component: SofieSettingsComponent
  let fixture: ComponentFixture<SofieSettingsComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SofieSettingsComponent],
      providers: [
        { provide: ConfigurationService, useValue: instance(mock()) },
        { provide: DialogService, useValue: instance(mock()) },
        { provide: NotificationService, useValue: instance(mock()) },
      ],
    }).compileComponents()

    fixture = TestBed.createComponent(SofieSettingsComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
