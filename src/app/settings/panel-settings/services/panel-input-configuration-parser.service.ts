import { Injectable } from '@angular/core'
import * as zod from 'zod'
import { KeyEvent, PanelCommandType, PanelInputConfiguration, PanelInputType } from '../models/panel-input-configuration'

@Injectable()
export class PanelInputConfigurationParser {
  private readonly actionCommand = zod.object({
    type: zod.literal(PanelCommandType.ACTION),
    actionId: zod.string(),
    actionArguments: zod.unknown().optional(),
  })

  private readonly modifierCommand = zod.object({
    type: zod.literal(PanelCommandType.MODIFIER),
    modifier: zod.string(),
  })

  private readonly tBarCommand = zod.object({
    type: zod.literal(PanelCommandType.T_BAR),
  })

  private readonly displayCommand = zod.object({
    type: zod.literal(PanelCommandType.DISPLAY),
  })

  private readonly panelInputConfigurationParser = zod.object({
    type: zod.nativeEnum(PanelInputType),
    color: zod.string().optional(),
    text: zod.string().optional(),
    triggersOn: zod.nativeEnum(KeyEvent).array().optional(),
    command: zod.any(zod.union([this.actionCommand, this.modifierCommand, this.tBarCommand, this.displayCommand])),
  })

  public parsePanelInputConfigurationWithoutId(panelInputConfiguration: unknown): Omit<PanelInputConfiguration, 'id'> {
    return this.panelInputConfigurationParser.parse(panelInputConfiguration)
  }

  public parsePanelInputConfigurationsWithoutId(panelInputConfigurations: unknown): Omit<PanelInputConfiguration, 'id'>[] {
    return this.panelInputConfigurationParser.array().parse(panelInputConfigurations)
  }
}
