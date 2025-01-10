import { Component, Input, OnInit } from '@angular/core'
import { PanelInputConfiguration, PanelInputType } from '../../../models/panel-input-configuration'
import { PanelLayoutConfiguration } from '../../../models/panel-layout-configuration'

interface SkaarhojMkt1a {
  left: PanelInputConfiguration[][]
  topDisplaySection: PanelInputConfiguration[][]
  betweenDisplays: PanelInputConfiguration[][]
  bottomDisplaySection: PanelInputConfiguration[][]
  belowBottomDisplay: PanelInputConfiguration[][]
  right: PanelInputConfiguration[][]
}

@Component({
  selector: 'sofie-skaarhoj-mkt1a-panel',
  templateUrl: './skaarhoj-mkt1a-panel.component.html',
  styleUrls: ['./skaarhoj-mkt1a-panel.component.scss'],
})
export class SkaarhojMkt1aPanelComponent implements OnInit {
  @Input()
  public panelLayoutConfiguration: PanelLayoutConfiguration

  public skaarhojMkt1a: SkaarhojMkt1a
  public defaultPanelInputConfigurations: PanelInputConfiguration[]

  private selectedPanelInputConfiguration: PanelInputConfiguration | undefined = undefined

  public ngOnInit(): void {
    this.createDefaultSkaarhojMkt1a()
    this.createSkaarhojMkt1a()
  }

  private createDefaultSkaarhojMkt1a(): void {
    this.defaultPanelInputConfigurations = [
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

  private createSkaarhojMkt1a(): void {
    this.skaarhojMkt1a = {
      left: [this.getPanelInputConfigurationRow(7, 8), this.getPanelInputConfigurationRow(5, 6), this.getPanelInputConfigurationRow(3, 4), this.getPanelInputConfigurationRow(1, 2)],
      topDisplaySection: [this.getPanelInputConfigurationRow(33, 36), this.getPanelInputConfigurationRow(29, 32)],
      betweenDisplays: [this.getPanelInputConfigurationRow(20, 23), this.getPanelInputConfigurationRow(16, 19), this.getPanelInputConfigurationRow(12, 15)],
      bottomDisplaySection: [this.getPanelInputConfigurationRow(41, 44), this.getPanelInputConfigurationRow(38, 40)],
      belowBottomDisplay: [this.getPanelInputConfigurationRow(9, 11)],
      right: [this.getPanelInputConfigurationRow(46, 46), this.getPanelInputConfigurationRow(50, 53)],
    }
  }

  private getPanelInputConfigurationRow(idStart: number, idEnd: number): PanelInputConfiguration[] {
    // TODO: Also get for modifiers
    const panelInputConfigurations: PanelInputConfiguration[] = []
    for (let i = idStart; i <= idEnd; i++) {
      const panelInputConfiguration: PanelInputConfiguration | undefined = this.getPanelInputConfiguration(i + '')
      if (panelInputConfiguration) {
        panelInputConfigurations.push(panelInputConfiguration)
      }
    }
    return panelInputConfigurations
  }

  private getPanelInputConfiguration(id: string): PanelInputConfiguration | undefined {
    const inputConfiguration: Omit<PanelInputConfiguration, 'id'> | undefined = this.panelLayoutConfiguration.inputConfigurations[id]
    if (inputConfiguration) {
      return {
        id,
        ...inputConfiguration,
      }
    }
    return this.defaultPanelInputConfigurations.find(inputConfiguration => inputConfiguration.id === id)
  }

  public markInputConfigurationAsSelected(panelInputConfiguration: PanelInputConfiguration): void {
    this.selectedPanelInputConfiguration = panelInputConfiguration
  }

  public isPanelInputConfigurationSelected(panelInputConfiguration: PanelInputConfiguration): boolean {
    if (!this.selectedPanelInputConfiguration) {
      return false
    }
    return this.selectedPanelInputConfiguration.id === panelInputConfiguration.id
  }
}
