import { Injectable } from '@angular/core'
import * as zod from 'zod'
import { PanelType, SkaarhojModel } from '../models/panel-enums'
import { PanelLayoutConfiguration } from '../models/panel-layout-configuration'
import { z } from 'zod'

@Injectable()
export class PanelLayoutConfigurationParser {
  private readonly panelLayoutConfigurationParser = zod.object({
    id: zod.string().min(1),
    name: zod.string(),
    type: zod.nativeEnum(PanelType),
    model: zod.nativeEnum(SkaarhojModel),
    inputConfigurations: zod.record(zod.string(), z.object({})),
  })

  private readonly panelLayoutConfigurationsParser = this.panelLayoutConfigurationParser.array()

  public parsePanelLayoutConfiguration(panelLayoutConfiguration: unknown): PanelLayoutConfiguration {
    return this.panelLayoutConfigurationParser.parse(panelLayoutConfiguration)
  }

  public parsePanelLayoutConfigurations(panelLayoutConfigurations: unknown): PanelLayoutConfiguration[] {
    return this.panelLayoutConfigurationsParser.parse(panelLayoutConfigurations)
  }
}
