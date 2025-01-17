export type PanelInputConfiguration = BaseInputConfiguration

export interface BaseInputConfiguration {
  id: string
  type: PanelInputType
  color?: string
  text?: string
  command?: PanelCommand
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
  EMPTY = 'EMPTY',
}

export enum KeyEvent {
  PRESSED = 'PRESSED',
  RELEASED = 'RELEASED',
}

export type PanelCommand = ActionPanelCommand | ModifierPanelCommand | TBarPanelCommand | EmptyPanelCommand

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

export interface EmptyPanelCommand extends BasePanelCommand {
  type: PanelCommandType.EMPTY
}
