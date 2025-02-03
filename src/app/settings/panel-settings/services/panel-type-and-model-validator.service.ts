import { Injectable } from '@angular/core'
import { PanelModel, PanelType, SkaarhojModel } from '../models/panel-enums'

const VALID_TYPE_AND_MODEL_COMBINATIONS: Map<PanelType, PanelModel[]> = new Map([[PanelType.SKAARHOJ, [SkaarhojModel.MK48, SkaarhojModel.MKT1A]]])

@Injectable()
export class PanelTypeAndModelValidatorService {
  public isTypeAndModelCombinationValid(panelType: PanelType, panelModel: PanelModel): boolean {
    const models: PanelModel[] | undefined = VALID_TYPE_AND_MODEL_COMBINATIONS.get(panelType)
    if (!models) {
      return false
    }
    return models.includes(panelModel)
  }
}
