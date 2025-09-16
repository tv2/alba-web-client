import { ComponentFixture, TestBed } from '@angular/core/testing'

import { AttentionBannerComponent } from './attention-banner.component'
import { NgIf } from '@angular/common'
import { IconButtonComponent } from '../../../shared/components/icon-button/icon-button.component'
import { MockComponent } from 'ng-mocks'

describe('AttentionBannerComponent', () => {
  let component: AttentionBannerComponent
  let fixture: ComponentFixture<AttentionBannerComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttentionBannerComponent, NgIf, MockComponent(IconButtonComponent)],
    }).compileComponents()

    fixture = TestBed.createComponent(AttentionBannerComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
