import { Component, Input, OnInit } from '@angular/core'
import { PanelLayoutConfiguration } from '../../../models/panel-layout-configuration'
import { PanelInputConfiguration, PanelInputType } from '../../../models/panel-input-configuration'

interface SkaarhojMk48 {
  top: PanelInputConfiguration[][]
  displays: PanelInputConfiguration[][][]
  bottom: PanelInputConfiguration[][]
}

@Component({
  selector: 'sofie-skaarhoj-mk48-panel',
  templateUrl: './skaarhoj-mk48-panel.component.html',
  styleUrls: ['./skaarhoj-mk48-panel.component.scss'],
})
export class SkaarhojMk48PanelComponent implements OnInit {
  @Input()
  public panelLayoutConfiguration: PanelLayoutConfiguration

  public skaarhojMk48: SkaarhojMk48
  public defaultPanelInputConfigurations: PanelInputConfiguration[]

  private selectedPanelInputConfiguration: PanelInputConfiguration | undefined = undefined

  public ngOnInit(): void {
    this.createDefaultSkaarhojMk48()
    this.createSkaarhojMk48()
  }

  private createDefaultSkaarhojMk48(): void {
    this.defaultPanelInputConfigurations = [
      ...this.createDefaultPanelInputConfigurationRow(37, 48, PanelInputType.BUTTON_WITH_DISPLAY),
      ...this.createDefaultPanelInputConfigurationRow(25, 36, PanelInputType.BUTTON),
      ...this.createDefaultPanelInputConfigurationRow(1, 12, PanelInputType.BUTTON),
      ...this.createDefaultPanelInputConfigurationRow(13, 24, PanelInputType.BUTTON),
      ...this.createDefaultPanelInputConfigurationRow(49, 60, PanelInputType.LED_DISPLAY),
      ...this.createDefaultPanelInputConfigurationRow(76, 99, PanelInputType.DISPLAY),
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

  private createSkaarhojMk48(): void {
    this.skaarhojMk48 = {
      top: [this.getPanelInputConfigurationRow(37, 48), this.getPanelInputConfigurationRow(25, 36)],
      displays: [
        [this.getPanelInputConfigurationRow(88, 91), this.getPanelInputConfigurationRow(76, 79)],
        [this.getPanelInputConfigurationRow(92, 95), this.getPanelInputConfigurationRow(80, 83)],
        [this.getPanelInputConfigurationRow(96, 99), this.getPanelInputConfigurationRow(84, 87)],
      ],
      bottom: [this.getPanelInputConfigurationRow(49, 60), this.getPanelInputConfigurationRow(13, 24), this.getPanelInputConfigurationRow(1, 12)],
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
