import { ComponentFixture, TestBed } from '@angular/core/testing'
import { instance, mock } from '@typestrong/ts-mockito'
import { ActionRankService } from 'src/app/shared/services/action-rank.service'

import { Tv2ActionPanelComponent } from './tv2-action-panel.component'

describe('ActionPanelComponent', () => {
  let component: Tv2ActionPanelComponent
  let fixture: ComponentFixture<Tv2ActionPanelComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Tv2ActionPanelComponent],
      providers: [{ provide: ActionRankService, useValue: instance(mock<ActionRankService>()) }],
    }).compileComponents()

    fixture = TestBed.createComponent(Tv2ActionPanelComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
