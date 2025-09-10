import { ComponentFixture, TestBed } from '@angular/core/testing'

import { StatusOverviewComponent } from './status-overview.component'
import { MockComponent } from 'ng-mocks'
import { HeaderComponent } from '../../../shared/components/header/header.component'

describe('StatusOverviewComponent', () => {
  let component: StatusOverviewComponent
  let fixture: ComponentFixture<StatusOverviewComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusOverviewComponent, MockComponent(HeaderComponent)],
    }).compileComponents()

    fixture = TestBed.createComponent(StatusOverviewComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
