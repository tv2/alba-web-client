import { PanelModel, PanelType } from './panel-enums'

export interface PanelLayoutConfiguration {
  id: string
  name: string
  type: PanelType
  model: PanelModel
  // TODO: Missing inputConfigurations
}
