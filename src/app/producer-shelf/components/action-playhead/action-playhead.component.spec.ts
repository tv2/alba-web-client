import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActionPlayheadComponent } from './action-playhead.component';

describe('ActionPlayheadComponent', () => {
  let component: ActionPlayheadComponent;
  let fixture: ComponentFixture<ActionPlayheadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ActionPlayheadComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActionPlayheadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
