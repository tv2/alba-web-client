import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChange, SimpleChanges } from '@angular/core'
import { PanelInputConfiguration } from '../../../models/panel-input-configuration'
import { SkaarhojMkt1a, SkaarhojPanelService } from '../../../services/skaarhoj-panel.service'
import { PanelInputConfigurationService } from '../../../services/panel-input-configuration.service'
import { ColumnComponent } from '../../../../../shared/components/column/column.component';
import { NgFor } from '@angular/common';
import { RowComponent } from '../../../../../shared/components/row/row.component';
import { PanelInputComponent } from '../panel-input/panel-input.component';

@Component({
    selector: 'alba-skaarhoj-mkt1a-panel',
    templateUrl: './skaarhoj-mkt1a-panel.component.html',
    styleUrls: ['./skaarhoj-mkt1a-panel.component.scss'],
    standalone: true,
    imports: [
        ColumnComponent,
        NgFor,
        RowComponent,
        PanelInputComponent,
    ],
})
export class SkaarhojMkt1aPanelComponent implements OnInit, OnChanges {
  @Input()
  public panelInputConfigurations: PanelInputConfiguration[]
  @Input()
  public activeModifierIds: string[] = []
  @Output()
  public panelInputConfigurationClicked: EventEmitter<PanelInputConfiguration> = new EventEmitter()

  public skaarhojMkt1a: SkaarhojMkt1a

  private selectedPanelInputConfiguration: PanelInputConfiguration | undefined = undefined

  constructor(
    private readonly skaarhojPanelService: SkaarhojPanelService,
    private readonly panelInputConfigurationService: PanelInputConfigurationService
  ) {}

  public ngOnInit(): void {
    this.createSkaarhojMkt1a()
  }

  private createSkaarhojMkt1a(): void {
    this.skaarhojMkt1a = this.skaarhojPanelService.createSkaarhojMkt1A(this.panelInputConfigurations, this.activeModifierIds)
  }

  public ngOnChanges(changes: SimpleChanges): void {
    const panelInputConfigurationsChanges: SimpleChange | undefined = changes['panelInputConfigurations']
    if (panelInputConfigurationsChanges.previousValue && this.panelInputConfigurationService.doesPanelInputConfigurationChangesDiffer(panelInputConfigurationsChanges)) {
      this.createSkaarhojMkt1a()
    }
    const activeModifierIdsChanges: SimpleChange | undefined = changes['activeModifierIds']
    if (activeModifierIdsChanges?.previousValue && activeModifierIdsChanges.previousValue !== activeModifierIdsChanges.currentValue) {
      this.createSkaarhojMkt1a()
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
