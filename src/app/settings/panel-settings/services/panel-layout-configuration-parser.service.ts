import { Injectable } from '@angular/core'
import * as zod from 'zod'
import { PanelType, SkaarhojModel } from '../models/panel-enums'
import { PanelLayoutConfiguration } from '../models/panel-layout-configuration'
import { PanelInputType } from '../models/panel-input-configuration'

@Injectable()
export class PanelLayoutConfigurationParser {
  private readonly panelLayoutConfigurationParser = zod.object({
    id: zod.string().min(1),
    name: zod.string(),
    type: zod.nativeEnum(PanelType),
    model: zod.nativeEnum(SkaarhojModel),
    inputConfigurations: zod.record(
      zod.string(),
      zod.object({
        type: zod.nativeEnum(PanelInputType),
        color: zod.string().optional(),
        text: zod.string().optional(),
        command: zod.any({}).optional(),
      })
    ),
  })

  private readonly panelLayoutConfigurationsParser = this.panelLayoutConfigurationParser.array()

  public parsePanelLayoutConfiguration(panelLayoutConfiguration: unknown): PanelLayoutConfiguration {
    return this.panelLayoutConfigurationParser.parse(panelLayoutConfiguration)
  }

  public parsePanelLayoutConfigurations(panelLayoutConfigurations: unknown): PanelLayoutConfiguration[] {
    return this.panelLayoutConfigurationsParser.parse(panelLayoutConfigurations)
  }
}
