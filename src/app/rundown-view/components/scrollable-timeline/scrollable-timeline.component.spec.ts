import { ComponentFixture, TestBed } from '@angular/core/testing'

import { ScrollableTimelineComponent } from './scrollable-timeline.component'
import { PartEntityService } from '../../../core/services/models/part-entity.service'
import { RundownService } from '../../../core/abstractions/rundown.service'
import { instance, mock } from '@typestrong/ts-mockito'
import { TimeService } from '../../../core/abstractions/time-service'
import { SpanningUntilSegmentEndAugmenter } from '../../services/spanning-until-segment-end-augmenter.service'
import { TimerPipe } from '../../../shared/pipes/timer/timer.pipe'
import { MockComponents } from 'ng-mocks'
import { TimelineMarkersComponent } from '../timeline-markers/timeline-markers.component'
import { OffsetablePartComponent } from '../offsetable-part/offsetable-part.component'
import { SegmentEndIndicatorComponent } from '../segment-end-indicator/segment-end-indicator.component'
import { EditorialLineComponent } from '../editorial-line/editorial-line.component'

describe(ScrollableTimelineComponent.name, () => {
  let component: ScrollableTimelineComponent
  let fixture: ComponentFixture<ScrollableTimelineComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScrollableTimelineComponent, MockComponents(TimelineMarkersComponent, OffsetablePartComponent, SegmentEndIndicatorComponent, EditorialLineComponent)],
      providers: [
        { provide: PartEntityService, useValue: instance(mock()) },
        { provide: RundownService, useValue: instance(mock()) },
        { provide: TimeService, useValue: instance(mock()) },
        { provide: SpanningUntilSegmentEndAugmenter, useValue: instance(mock()) },
        TimerPipe,
      ],
    }).compileComponents()

    fixture = TestBed.createComponent(ScrollableTimelineComponent)
    component = fixture.componentInstance
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
