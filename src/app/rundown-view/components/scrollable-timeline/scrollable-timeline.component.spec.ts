import { ComponentFixture, TestBed } from '@angular/core/testing'

import { ScrollableTimelineComponent } from './scrollable-timeline.component'
import { PartEntityService } from '../../../core/services/models/part-entity.service'
import { RundownService } from '../../../core/abstractions/rundown.service'
import { instance, mock } from '@typestrong/ts-mockito'
import { SharedModule } from '../../../shared/shared.module'
import { TimeService } from '../../../core/abstractions/time-service'

describe(ScrollableTimelineComponent.name, () => {
  let component: ScrollableTimelineComponent
  let fixture: ComponentFixture<ScrollableTimelineComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ScrollableTimelineComponent],
      imports: [SharedModule],
      providers: [
        { provide: PartEntityService, useValue: instance(mock()) },
        { provide: RundownService, useValue: instance(mock()) },
        { provide: TimeService, useValue: instance(mock()) },
      ],
    }).compileComponents()

    fixture = TestBed.createComponent(ScrollableTimelineComponent)
    component = fixture.componentInstance
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
