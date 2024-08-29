import { ComponentFixture, TestBed } from '@angular/core/testing'

import { UnfocusedComponent } from './unfocused.component'

describe('UnfocusedComponent', () => {
  let component: UnfocusedComponent
  let fixture: ComponentFixture<UnfocusedComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UnfocusedComponent],
    }).compileComponents()

    fixture = TestBed.createComponent(UnfocusedComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
