export type PanelInputConfiguration = BaseInputConfiguration

export interface BaseInputConfiguration {
  id: string
  type: PanelInputType
  command?: PanelCommand
  color?: string
  text?: string
  triggersOn?: KeyEvent[]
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
  T_BAR = 'T_BAR',
  DISPLAY = 'DISPLAY',
  MACRO = 'MACRO',
}

export enum KeyEvent {
  PRESSED = 'PRESSED',
  RELEASED = 'RELEASED',
}

export type PanelCommand = ActionPanelCommand | ModifierPanelCommand | TBarPanelCommand | DisplayPanelCommand | MacroPanelCommand

export interface BasePanelCommand {
  type: PanelCommandType
}

export interface ActionPanelCommand extends BasePanelCommand {
  type: PanelCommandType.ACTION
  actionId: string
  actionArguments?: unknown
}

export interface ModifierPanelCommand extends BasePanelCommand {
  type: PanelCommandType.MODIFIER
  modifier: string
}

export interface TBarPanelCommand extends BasePanelCommand {
  type: PanelCommandType.T_BAR
}

export interface DisplayPanelCommand extends BasePanelCommand {
  type: PanelCommandType.DISPLAY
}

export interface MacroPanelCommand extends BasePanelCommand {
  type: PanelCommandType.MACRO
  macroId: string
}
