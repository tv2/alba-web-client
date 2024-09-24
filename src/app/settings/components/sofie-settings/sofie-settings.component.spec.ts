import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SofieSettingsComponent } from './sofie-settings.component';

describe('SofieSettingsComponent', () => {
  let component: SofieSettingsComponent;
  let fixture: ComponentFixture<SofieSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SofieSettingsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SofieSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
