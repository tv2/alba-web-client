import { Injectable, SimpleChange } from '@angular/core'
import { PanelInputConfiguration } from '../models/panel-input-configuration'

@Injectable()
export class PanelInputConfigurationService {
  public doesPanelInputConfigurationChangesDiffer(panelInputConfigurationsChanges: SimpleChange): boolean {
    if (panelInputConfigurationsChanges.currentValue.length !== panelInputConfigurationsChanges.previousValue.length) {
      return true
    }
    for (let i = 0; i < panelInputConfigurationsChanges.currentValue.length; i++) {
      if (!this.isPanelInputConfigurationEqual(panelInputConfigurationsChanges.currentValue[i], panelInputConfigurationsChanges.previousValue[i])) {
        return true
      }
    }

    return false
  }

  private isPanelInputConfigurationEqual(a: PanelInputConfiguration, b: PanelInputConfiguration): boolean {
    return JSON.stringify(a) === JSON.stringify(b)
  }
}
