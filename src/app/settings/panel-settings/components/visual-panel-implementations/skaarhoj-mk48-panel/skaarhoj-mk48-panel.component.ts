import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChange, SimpleChanges } from '@angular/core'
import { PanelInputConfiguration } from '../../../models/panel-input-configuration'
import { SkaarhojMk48, SkaarhojPanelService } from '../../../services/skaarhoj-panel.service'
import { PanelInputConfigurationService } from '../../../services/panel-input-configuration.service'
import { NgFor } from '@angular/common';
import { RowComponent } from '../../../../../shared/components/row/row.component';
import { PanelInputComponent } from '../panel-input/panel-input.component';

@Component({
    selector: 'alba-skaarhoj-mk48-panel',
    templateUrl: './skaarhoj-mk48-panel.component.html',
    styleUrls: ['./skaarhoj-mk48-panel.component.scss'],
    standalone: true,
    imports: [
        NgFor,
        RowComponent,
        PanelInputComponent,
    ],
})
export class SkaarhojMk48PanelComponent implements OnInit, OnChanges {
  @Input()
  public panelInputConfigurations: PanelInputConfiguration[]
  @Input()
  public activeModifierIds: string[] = []
  @Output()
  public panelInputConfigurationClicked: EventEmitter<PanelInputConfiguration> = new EventEmitter()

  public skaarhojMk48: SkaarhojMk48

  private selectedPanelInputConfiguration: PanelInputConfiguration | undefined = undefined

  constructor(
    private readonly skaarhojPanelService: SkaarhojPanelService,
    private readonly panelInputConfigurationService: PanelInputConfigurationService
  ) {}

  public ngOnInit(): void {
    this.createSkaarhojMk48()
  }

  private createSkaarhojMk48(): void {
    this.skaarhojMk48 = this.skaarhojPanelService.createSkaarhojMk48(this.panelInputConfigurations, this.activeModifierIds)
  }

  public ngOnChanges(changes: SimpleChanges): void {
    const panelInputConfigurationsChanges: SimpleChange | undefined = changes['panelInputConfigurations']
    if (panelInputConfigurationsChanges.previousValue && this.panelInputConfigurationService.doesPanelInputConfigurationChangesDiffer(panelInputConfigurationsChanges)) {
      this.createSkaarhojMk48()
    }
    const activeModifierIdsChanges: SimpleChange | undefined = changes['activeModifierIds']
    if (activeModifierIdsChanges?.previousValue && activeModifierIdsChanges.previousValue !== activeModifierIdsChanges.currentValue) {
      this.createSkaarhojMk48()
    }
  }

  public markInputConfigurationAsSelected(panelInputConfiguration: PanelInputConfiguration): void {
    this.selectedPanelInputConfiguration = panelInputConfiguration
    this.panelInputConfigurationClicked.emit(this.selectedPanelInputConfiguration)
  }

  public isPanelInputConfigurationSelected(panelInputConfiguration: PanelInputConfiguration): boolean {
    if (!this.selectedPanelInputConfiguration) {
      return false
    }
    return this.selectedPanelInputConfiguration.id === panelInputConfiguration.id
  }
}
