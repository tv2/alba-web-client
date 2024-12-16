import { Component, OnInit } from '@angular/core'
import { PanelInputModifier } from '../../models/panel-input-modifier'
import { PanelInputModifierStateService } from '../../services/panel-input-modifier-state.service'
import { SofieTableHeader } from '../../../../shared/components/table/table.component'

@Component({
  selector: 'sofie-panel-input-modifiers',
  templateUrl: './panel-input-modifiers.component.html',
  styleUrls: ['./panel-input-modifiers.component.scss'],
})
export class PanelInputModifiersComponent implements OnInit {
  public panelInputModifiers: PanelInputModifier[] = []

  public readonly headers: SofieTableHeader<PanelInputModifier>[] = [
    {
      name: $localize`panel-input-modifier.column-title.name`,
      sortCallback: (a: PanelInputModifier, b: PanelInputModifier): number => a.name.localeCompare(b.name),
    },
  ]

  constructor(private readonly panelInputModifierStateService: PanelInputModifierStateService) {}

  public ngOnInit(): void {
    this.panelInputModifierStateService.subscribeToPanelInputModifiers(panelInputModifiers => (this.panelInputModifiers = panelInputModifiers))
  }
}
