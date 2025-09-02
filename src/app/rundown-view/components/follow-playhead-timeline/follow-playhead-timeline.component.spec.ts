import { ComponentFixture, TestBed } from '@angular/core/testing'

import { FollowPlayheadTimelineComponent } from './follow-playhead-timeline.component'
import { PartEntityService } from '../../../core/services/models/part-entity.service'
import { RundownService } from '../../../core/abstractions/rundown.service'
import { instance, mock } from '@typestrong/ts-mockito'
import { SharedModule } from '../../../shared/shared.module'
import { TimeService } from '../../../core/abstractions/time-service'
import { SpanningUntilSegmentEndAugmenter } from '../../services/spanning-until-segment-end-augmenter.service'

describe(FollowPlayheadTimelineComponent.name, () => {
  let component: FollowPlayheadTimelineComponent
  let fixture: ComponentFixture<FollowPlayheadTimelineComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FollowPlayheadTimelineComponent],
      imports: [SharedModule],
      providers: [
        { provide: PartEntityService, useValue: instance(mock()) },
        { provide: RundownService, useValue: instance(mock()) },
        { provide: TimeService, useValue: instance(mock()) },
        { provide: SpanningUntilSegmentEndAugmenter, useValue: instance(mock()) },
      ],
    }).compileComponents()

    fixture = TestBed.createComponent(FollowPlayheadTimelineComponent)
    component = fixture.componentInstance
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
