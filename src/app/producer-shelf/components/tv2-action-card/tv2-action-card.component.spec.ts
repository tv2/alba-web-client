import { Tv2ActionCardComponent } from './tv2-action-card.component'
import { instance, mock } from '@typestrong/ts-mockito'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { ChangeDetectorRef, ElementRef } from '@angular/core'
import { MediaStateService } from '../../../shared/services/media-state.service'
import { DeviceDetectorService } from 'ngx-device-detector'

describe('ActionCardComponent', () => {
  it('should create', () => {
    const testee: Tv2ActionCardComponent = new Tv2ActionCardComponent(
      instance(mock(ConfigurationService)),
      instance(mock(ChangeDetectorRef)),
      instance(mock(ElementRef)),
      instance(mock(MediaStateService)),
      instance(mock(DeviceDetectorService))
    )
    expect(testee).toBeTruthy()
  })
})
