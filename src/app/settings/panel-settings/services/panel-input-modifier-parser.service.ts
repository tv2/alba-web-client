import { Injectable } from '@angular/core'
import { PanelInputModifier } from '../models/panel-input-modifier'
import * as zod from 'zod'

@Injectable()
export class PanelInputModifierParser {
  private readonly panelInputModifierParser = zod.object({
    id: zod.string().min(1),
    name: zod.string(),
  })

  public parsePanelInputModifier(panelInputModifier: unknown): PanelInputModifier {
    return this.panelInputModifierParser.parse(panelInputModifier)
  }

  public parsePanelInputModifiers(panelInputModifiers: unknown): PanelInputModifier[] {
    return this.panelInputModifierParser.array().parse(panelInputModifiers)
  }
}
