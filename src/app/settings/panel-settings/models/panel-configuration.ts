import { PanelModel, PanelType } from './panel-enums'

export interface PanelConfiguration {
  id: string
  type: PanelType
  model: PanelModel
  hostname: string
  panelGroupId: string
  panelLayoutConfigurationId?: string
  isDisabled: boolean
}
