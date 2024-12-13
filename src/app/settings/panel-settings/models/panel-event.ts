import { TypedEvent } from '../../../event-system/abstractions/event-observer.service'
import { PanelEventType } from './panel-event-type'
import { PanelConfiguration } from './panel-configuration'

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
