import { ComponentFixture, TestBed } from '@angular/core/testing'
import { StickySegmentComponent } from './sticky-segment.component'
import { TestEntityFactory } from '../../../test/factories/test-entity.factory'
import { Component } from '@angular/core'
import { SegmentComponent } from '../segment/segment.component'

@Component({
  selector: 'alba-segment',
  template: '',
})
class MockedSegmentComponent {}

describe('StickySegmentComponent', () => {
  it('should create', async () => {
    await configureTestBed()
    const fixture: ComponentFixture<StickySegmentComponent> = TestBed.createComponent(StickySegmentComponent)
    const component: StickySegmentComponent = fixture.componentInstance
    component.segment = TestEntityFactory.createSegment()
    expect(component).toBeTruthy()
  })
})

async function configureTestBed(): Promise<void> {
  TestBed.overrideComponent(StickySegmentComponent, { remove: { imports: [SegmentComponent] }, add: { imports: [MockedSegmentComponent] } })
  await TestBed.configureTestingModule({
    imports: [StickySegmentComponent],
    providers: [],
  }).compileComponents()
}
