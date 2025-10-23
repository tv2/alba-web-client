import { ComponentFixture, TestBed } from '@angular/core/testing'
import { InvalidPartTooltipComponent } from './invalid-part-tooltip.component'
import { MockComponent } from 'ng-mocks'
import { AttentionBannerComponent } from '../../attention-banner/attention-banner.component'

describe('InvalidPartTooltipComponent', () => {
  let component: InvalidPartTooltipComponent
  let fixture: ComponentFixture<InvalidPartTooltipComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvalidPartTooltipComponent, MockComponent(AttentionBannerComponent)],
    }).compileComponents()

    fixture = TestBed.createComponent(InvalidPartTooltipComponent)
    component = fixture.componentInstance
  })

  it('should create', () => {
    component.invalidity = { reason: 'The invalidity reason' }
    expect(component).toBeTruthy()
  })
})
