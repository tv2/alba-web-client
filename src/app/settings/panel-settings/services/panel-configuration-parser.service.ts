import { Injectable } from '@angular/core'
import * as zod from 'zod'
import { PanelType, SkaarhojModel } from '../models/panel-enums'
import { PanelConfiguration } from '../models/panel-configuration'

@Injectable()
export class PanelConfigurationParser {
  constructor() {}

  private readonly panelConfigurationParser = zod.object({
    id: zod.string().min(1),
    type: zod.nativeEnum(PanelType),
    model: zod.nativeEnum(SkaarhojModel),
    hostname: zod.string(),
    panelGroupId: zod.string(),
    panelLayoutConfigurationId: zod.string().optional(),
    isDisabled: zod.boolean(),
  })

  private readonly panelConfigurationsParser = this.panelConfigurationParser.array()

  public parsePanelConfiguration(panelConfiguration: unknown): PanelConfiguration {
    return this.panelConfigurationParser.parse(panelConfiguration)
  }

  public parsePanelConfigurations(panelConfigurations: unknown): PanelConfiguration[] {
    return this.panelConfigurationsParser.parse(panelConfigurations)
  }
}
