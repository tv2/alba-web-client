import { Component, OnInit } from '@angular/core'
import { PanelInputModifier } from '../../models/panel-input-modifier'
import { PanelInputModifierStateService } from '../../services/panel-input-modifier-state.service'
import { AlbaTableHeader, TableComponent } from '../../../../shared/components/table/table.component'
import { DialogService } from '../../../../shared/services/dialog.service'
import { EditPanelInputModifierDialogComponent } from '../edit-panel-input-modifier-dialog/edit-panel-input-modifier-dialog.component'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { DialogColorScheme, DialogSeverity } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { PanelInputModifierParser } from '../../services/panel-input-modifier-parser.service'
import { CardComponent } from '../../../../shared/components/card/card.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { JsonExportButtonComponent } from '../../../../shared/components/json-export-button/json-export-button.component';
import { JsonImportButtonComponent } from '../../../../shared/components/json-import-button/json-import-button.component';
import { IconButtonComponent } from '../../../../shared/components/icon-button/icon-button.component';

@Component({
    selector: 'alba-panel-input-modifiers',
    templateUrl: './panel-input-modifiers.component.html',
    styleUrls: ['./panel-input-modifiers.component.scss'],
    standalone: true,
    imports: [
        CardComponent,
        SpacerComponent,
        ButtonGroupComponent,
        ButtonComponent,
        JsonExportButtonComponent,
        JsonImportButtonComponent,
        TableComponent,
        IconButtonComponent,
    ],
})
export class PanelInputModifiersComponent implements OnInit {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize
  protected readonly panelInputModifiersFileName: string = 'panel-input-modifiers'

  public deleteTooltipMessage: string = $localize`panel-input-modifier.delete.tooltip`
  public disabledDeleteTooltipMessage: string = $localize`panel-input-modifier.delete.disabled.tooltip`

  public panelInputModifiers: PanelInputModifier[] = []
  public nonDeletablePanelInputModifiers: PanelInputModifier[] = []

  public readonly headers: AlbaTableHeader<PanelInputModifier>[] = [
    {
      name: $localize`panel-input-modifier.column-title.name`,
      sortCallback: (a: PanelInputModifier, b: PanelInputModifier): number => a.name.localeCompare(b.name),
    },
  ]

  constructor(
    private readonly panelInputModifierStateService: PanelInputModifierStateService,
    private readonly dialogService: DialogService,
    private readonly panelInputModifierParser: PanelInputModifierParser
  ) {}

  public ngOnInit(): void {
    this.panelInputModifierStateService.subscribeToPanelInputModifiers(panelInputModifiers => (this.panelInputModifiers = panelInputModifiers))
    this.panelInputModifierStateService.subscribeToNonDeletablePanelInputModifiers(nonDeletablePanelInputModifiers => (this.nonDeletablePanelInputModifiers = nonDeletablePanelInputModifiers))
  }

  public openCreateModifier(): void {
    this.dialogService.openSidebarDialog(EditPanelInputModifierDialogComponent, (panelInputModifier?: PanelInputModifier) => {
      if (!panelInputModifier) {
        return
      }
      this.panelInputModifierStateService.createPanelInputModifier(panelInputModifier)
    })
  }

  public deletePanelInputModifier(panelInputModifier: PanelInputModifier): void {
    this.dialogService.createConfirmDialog(
      $localize`panel-input-modifier.confirm-delete.title`,
      $localize`panel-input-modifier.confirm-delete.message`,
      $localize`global.delete.label`,
      () => this.panelInputModifierStateService.deletePanelInputModifier(panelInputModifier),
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  public isDeleteDisabled(panelInputModifier: PanelInputModifier): boolean {
    return this.nonDeletablePanelInputModifiers.includes(panelInputModifier)
  }

  public saveUploadedPanelInputModifiers(panelInputModifiers: PanelInputModifier[]): void {
    panelInputModifiers
      .filter(panelInputModifier => this.panelInputModifiers.every(existingPanelInputModifier => existingPanelInputModifier.id !== panelInputModifier.id))
      .forEach(panelInputModifier => this.panelInputModifierStateService.createPanelInputModifier(panelInputModifier))
  }

  public validatePanelInputModifiers(panelInputModifiers: PanelInputModifier[]): boolean {
    try {
      return !!this.panelInputModifierParser.parsePanelInputModifiers(panelInputModifiers)
    } catch {
      return false
    }
  }
}
