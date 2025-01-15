import { PanelModel, PanelType } from './panel-enums'
import { PanelInputConfiguration } from './panel-input-configuration'

export interface PanelLayoutConfiguration {
  id: string
  name: string
  type: PanelType
  model: PanelModel
  inputConfigurations: Record<string, Omit<PanelInputConfiguration, 'id'>>
}
