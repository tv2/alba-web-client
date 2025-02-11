import { Injectable } from '@angular/core'
import { PanelCommandType, PanelInputConfiguration, PanelInputType } from '../models/panel-input-configuration'

export interface SkaarhojMkt1a {
  left: PanelInputConfiguration[][]
  topDisplaySection: PanelInputConfiguration[][]
  betweenDisplays: PanelInputConfiguration[][]
  bottomDisplaySection: PanelInputConfiguration[][]
  belowBottomDisplay: PanelInputConfiguration[][]
  right: PanelInputConfiguration[][]
}

export interface SkaarhojMk48 {
  top: PanelInputConfiguration[][]
  displays: PanelInputConfiguration[][][]
  bottom: PanelInputConfiguration[][]
}

const MODIFIER_DELIMITER: string = ';'

@Injectable()
export class SkaarhojPanelService {
  private defaultSkaarhojMkt1a: PanelInputConfiguration[]
  private defaultSkaarhojMk48: PanelInputConfiguration[]

  constructor() {
    this.createDefaultSkaarhojMkt1a()
    this.createDefaultSkaarhojMk48()
  }

  private createDefaultSkaarhojMkt1a(): void {
    this.defaultSkaarhojMkt1a = [
      ...this.createDefaultPanelInputConfigurationRow(1, 8, PanelInputType.BUTTON_WITH_DISPLAY),
      ...this.createDefaultPanelInputConfigurationRow(9, 23, PanelInputType.BUTTON),
      ...this.createDefaultPanelInputConfigurationRow(29, 36, PanelInputType.DISPLAY),
      ...this.createDefaultPanelInputConfigurationRow(38, 44, PanelInputType.DISPLAY),
      ...this.createDefaultPanelInputConfigurationRow(50, 53, PanelInputType.DISPLAY),
      this.createDefaultPanelInputConfiguration('46', PanelInputType.FADER),
    ]
  }

  private createDefaultPanelInputConfigurationRow(idStart: number, idEnd: number, type: PanelInputType): PanelInputConfiguration[] {
    const panelInputConfigurations: PanelInputConfiguration[] = []
    for (let i = idStart; i <= idEnd; i++) {
      panelInputConfigurations.push(this.createDefaultPanelInputConfiguration(i + '', type))
    }
    return panelInputConfigurations
  }

  private createDefaultPanelInputConfiguration(id: string, type: PanelInputType): PanelInputConfiguration {
    return {
      id,
      type,
    }
  }

  private createDefaultSkaarhojMk48(): void {
    this.defaultSkaarhojMk48 = [
      ...this.createDefaultPanelInputConfigurationRow(37, 48, PanelInputType.BUTTON_WITH_DISPLAY),
      ...this.createDefaultPanelInputConfigurationRow(25, 36, PanelInputType.BUTTON),
      ...this.createDefaultPanelInputConfigurationRow(1, 12, PanelInputType.BUTTON),
      ...this.createDefaultPanelInputConfigurationRow(13, 24, PanelInputType.BUTTON),
      ...this.createDefaultPanelInputConfigurationRow(49, 60, PanelInputType.LED_DISPLAY),
      ...this.createDefaultPanelInputConfigurationRow(76, 99, PanelInputType.DISPLAY),
    ]
  }

  public createSkaarhojMkt1A(panelInputConfigurations: PanelInputConfiguration[], modifierIds: string[]): SkaarhojMkt1a {
    return {
      left: [
        this.getPanelInputConfigurationRow(panelInputConfigurations, 7, 8, this.defaultSkaarhojMkt1a, modifierIds),
        this.getPanelInputConfigurationRow(panelInputConfigurations, 5, 6, this.defaultSkaarhojMkt1a, modifierIds),
        this.getPanelInputConfigurationRow(panelInputConfigurations, 3, 4, this.defaultSkaarhojMkt1a, modifierIds),
        this.getPanelInputConfigurationRow(panelInputConfigurations, 1, 2, this.defaultSkaarhojMkt1a, modifierIds),
      ],
      topDisplaySection: [
        this.getPanelInputConfigurationRow(panelInputConfigurations, 33, 36, this.defaultSkaarhojMkt1a, modifierIds),
        this.getPanelInputConfigurationRow(panelInputConfigurations, 29, 32, this.defaultSkaarhojMkt1a, modifierIds),
      ],
      betweenDisplays: [
        this.getPanelInputConfigurationRow(panelInputConfigurations, 20, 23, this.defaultSkaarhojMkt1a, modifierIds),
        this.getPanelInputConfigurationRow(panelInputConfigurations, 16, 19, this.defaultSkaarhojMkt1a, modifierIds),
        this.getPanelInputConfigurationRow(panelInputConfigurations, 12, 15, this.defaultSkaarhojMkt1a, modifierIds),
      ],
      bottomDisplaySection: [
        this.getPanelInputConfigurationRow(panelInputConfigurations, 41, 44, this.defaultSkaarhojMkt1a, modifierIds),
        this.getPanelInputConfigurationRow(panelInputConfigurations, 38, 40, this.defaultSkaarhojMkt1a, modifierIds),
      ],
      belowBottomDisplay: [this.getPanelInputConfigurationRow(panelInputConfigurations, 9, 11, this.defaultSkaarhojMkt1a, modifierIds)],
      right: [
        this.getPanelInputConfigurationRow(panelInputConfigurations, 46, 46, this.defaultSkaarhojMkt1a, modifierIds),
        this.getPanelInputConfigurationRow(panelInputConfigurations, 50, 53, this.defaultSkaarhojMkt1a, modifierIds),
      ],
    }
  }

  private getPanelInputConfigurationRow(
    panelInputConfigurations: PanelInputConfiguration[],
    idStart: number,
    idEnd: number,
    defaultPanelInputConfigurations: PanelInputConfiguration[],
    modifierIds: string[]
  ): PanelInputConfiguration[] {
    const result: PanelInputConfiguration[] = []
    for (let i = idStart; i <= idEnd; i++) {
      const panelInputConfiguration: PanelInputConfiguration | undefined = this.getPanelInputConfiguration(i + '', panelInputConfigurations, defaultPanelInputConfigurations, modifierIds)
      if (panelInputConfiguration) {
        result.push(panelInputConfiguration)
      }
    }
    return result
  }

  private getPanelInputConfiguration(
    inputConfigurationIdToFind: string,
    panelInputConfigurations: PanelInputConfiguration[],
    defaultPanelInputConfigurations: PanelInputConfiguration[],
    modifierIds: string[]
  ): PanelInputConfiguration | undefined {
    const inputConfiguration: Omit<PanelInputConfiguration, 'id'> | undefined = panelInputConfigurations.find(panelInputConfiguration => {
      if (modifierIds.length === 0 || panelInputConfiguration.command?.type === PanelCommandType.MODIFIER) {
        return panelInputConfiguration.id === inputConfigurationIdToFind
      }
      const separatedIds: string[] = panelInputConfiguration.id.split(MODIFIER_DELIMITER)
      if (modifierIds.length !== separatedIds.length - 1) {
        return false
      }
      if (inputConfigurationIdToFind !== separatedIds[separatedIds.length - 1]) {
        return false
      }
      return modifierIds.every(modifiedId => separatedIds.includes(modifiedId))
    })
    if (inputConfiguration) {
      return {
        ...inputConfiguration,
        id: inputConfigurationIdToFind,
      }
    }
    return defaultPanelInputConfigurations.find(inputConfiguration => inputConfiguration.id === inputConfigurationIdToFind)
  }

  public createSkaarhojMk48(panelInputConfigurations: PanelInputConfiguration[], modifierIds: string[]): SkaarhojMk48 {
    return {
      top: [
        this.getPanelInputConfigurationRow(panelInputConfigurations, 37, 48, this.defaultSkaarhojMk48, modifierIds),
        this.getPanelInputConfigurationRow(panelInputConfigurations, 25, 36, this.defaultSkaarhojMk48, modifierIds),
      ],
      displays: [
        [
          this.getPanelInputConfigurationRow(panelInputConfigurations, 88, 91, this.defaultSkaarhojMk48, modifierIds),
          this.getPanelInputConfigurationRow(panelInputConfigurations, 76, 79, this.defaultSkaarhojMk48, modifierIds),
        ],
        [
          this.getPanelInputConfigurationRow(panelInputConfigurations, 92, 95, this.defaultSkaarhojMk48, modifierIds),
          this.getPanelInputConfigurationRow(panelInputConfigurations, 80, 83, this.defaultSkaarhojMk48, modifierIds),
        ],
        [
          this.getPanelInputConfigurationRow(panelInputConfigurations, 96, 99, this.defaultSkaarhojMk48, modifierIds),
          this.getPanelInputConfigurationRow(panelInputConfigurations, 84, 87, this.defaultSkaarhojMk48, modifierIds),
        ],
      ],
      bottom: [
        this.getPanelInputConfigurationRow(panelInputConfigurations, 49, 60, this.defaultSkaarhojMk48, modifierIds),
        this.getPanelInputConfigurationRow(panelInputConfigurations, 13, 24, this.defaultSkaarhojMk48, modifierIds),
        this.getPanelInputConfigurationRow(panelInputConfigurations, 1, 12, this.defaultSkaarhojMk48, modifierIds),
      ],
    }
  }
}
