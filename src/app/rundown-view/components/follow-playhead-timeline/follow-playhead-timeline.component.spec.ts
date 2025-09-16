import { ComponentFixture, TestBed } from '@angular/core/testing'

import { FollowPlayheadTimelineComponent } from './follow-playhead-timeline.component'
import { PartEntityService } from '../../../core/services/models/part-entity.service'
import { RundownService } from '../../../core/abstractions/rundown.service'
import { instance, mock } from '@typestrong/ts-mockito'
import { TimeService } from '../../../core/abstractions/time-service'
import { SpanningUntilSegmentEndAugmenter } from '../../services/spanning-until-segment-end-augmenter.service'
import { TimerPipe } from '../../../shared/pipes/timer/timer.pipe'
import { Logger } from '../../../core/abstractions/logger.service'
import { TestLoggerFactory } from '../../../test/factories/test-logger.factory'
import { MockComponents } from 'ng-mocks'
import { TimelineMarkersComponent } from '../timeline-markers/timeline-markers.component'
import { OffsetablePartComponent } from '../offsetable-part/offsetable-part.component'
import { SegmentEndIndicatorComponent } from '../segment-end-indicator/segment-end-indicator.component'
import { TimelinePlayheadComponent } from '../timeline-playhead/timeline-playhead.component'
import { EditorialLineComponent } from '../editorial-line/editorial-line.component'
import { MinimumPipe } from '../../../shared/pipes/minimum.pipe'
import { MaximumPipe } from '../../../shared/pipes/maximum.pipe'

describe(FollowPlayheadTimelineComponent.name, () => {
  let component: FollowPlayheadTimelineComponent
  let fixture: ComponentFixture<FollowPlayheadTimelineComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FollowPlayheadTimelineComponent,
        MockComponents(TimelineMarkersComponent, OffsetablePartComponent, SegmentEndIndicatorComponent, TimelinePlayheadComponent, EditorialLineComponent),
        MinimumPipe,
        MaximumPipe,
      ],
      providers: [
        { provide: PartEntityService, useValue: instance(mock()) },
        { provide: RundownService, useValue: instance(mock()) },
        { provide: TimeService, useValue: instance(mock()) },
        { provide: SpanningUntilSegmentEndAugmenter, useValue: instance(mock()) },
        { provide: Logger, useValue: new TestLoggerFactory().createLogger() },
        TimerPipe,
      ],
    }).compileComponents()

    fixture = TestBed.createComponent(FollowPlayheadTimelineComponent)
    component = fixture.componentInstance
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
