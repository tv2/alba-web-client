import { TypedEvent } from '../../../event-system/abstractions/event-observer.service'
import { PanelEventType } from './panel-event-type'
import { PanelConfiguration } from './panel-configuration'
import { PanelLayoutConfiguration } from './panel-layout-configuration'
import { PanelInputModifier } from './panel-input-modifier'

export interface PanelEvent extends TypedEvent {
  type: PanelEventType
}

export interface PanelConfigurationCreatedEvent extends PanelEvent {
  type: PanelEventType.PANEL_CONFIGURATION_CREATED
  panelConfiguration: PanelConfiguration
}

export interface PanelConfigurationUpdatedEvent extends PanelEvent {
  type: PanelEventType.PANEL_CONFIGURATION_UPDATED
  panelConfiguration: PanelConfiguration
}

export interface PanelConfigurationDeletedEvent extends PanelEvent {
  type: PanelEventType.PANEL_CONFIGURATION_DELETED
  panelConfigurationId: string
}

export interface PanelLayoutConfigurationCreatedEvent extends PanelEvent {
  type: PanelEventType.PANEL_LAYOUT_CONFIGURATION_CREATED
  panelLayoutConfiguration: PanelLayoutConfiguration
}

export interface PanelLayoutConfigurationUpdatedEvent extends PanelEvent {
  type: PanelEventType.PANEL_LAYOUT_CONFIGURATION_UPDATED
  panelLayoutConfiguration: PanelLayoutConfiguration
}

export interface PanelLayoutConfigurationDeletedEvent extends PanelEvent {
  type: PanelEventType.PANEL_LAYOUT_CONFIGURATION_DELETED
  panelLayoutConfigurationId: string
}

export interface PanelInputModifierCreatedEvent extends PanelEvent {
  type: PanelEventType.PANEL_INPUT_MODIFIER_CREATED
  panelInputModifier: PanelInputModifier
}

export interface PanelInputModifierDeletedEvent extends PanelEvent {
  type: PanelEventType.PANEL_INPUT_MODIFIER_DELETED
  panelInputModifierId: string
}
