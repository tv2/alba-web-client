export type PanelInputConfiguration = BaseInputConfiguration

export interface BaseInputConfiguration {
  id: string
  type: PanelInputType
  color?: string
  text?: string
  command?: PanelCommand
}

export enum PanelInputType {
  BUTTON = 'BUTTON',
  BUTTON_WITH_DISPLAY = 'BUTTON_WITH_DISPLAY',
  DISPLAY = 'DISPLAY',
  LED_DISPLAY = 'LED_DISPLAY',
  FADER = 'FADER',
}

export enum PanelCommandType {
  ACTION = 'ACTION',
  MODIFIER = 'MODIFIER',
}

export type PanelCommand = ActionPanelCommand

export interface ActionPanelCommand {
  type: PanelCommandType.ACTION
  actionId: string
}
