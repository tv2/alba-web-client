import { Component, OnDestroy, OnInit } from '@angular/core'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { Macro } from '../../../../shared/models/macro'
import { Subject, takeUntil } from 'rxjs'
import { MacroStateService } from '../../../../core/services/macro-state.service'
import { AlbaTableHeader, TableComponent } from '../../../../shared/components/table/table.component'
import { DialogService } from '../../../../shared/services/dialog.service'
import { EditMacroDialogComponent } from '../edit-macro-dialog/edit-macro-dialog.component'
import { DialogColorScheme, DialogSeverity } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { MacroParser } from '../../../../shared/abstractions/macro-parser.service'
import { CardComponent } from '../../../../shared/components/card/card.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { JsonExportButtonComponent } from '../../../../shared/components/json-export-button/json-export-button.component';
import { JsonImportButtonComponent } from '../../../../shared/components/json-import-button/json-import-button.component';
import { IconButtonComponent } from '../../../../shared/components/icon-button/icon-button.component';

@Component({
    selector: 'alba-macros',
    templateUrl: './macros.component.html',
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
export class MacrosComponent implements OnInit, OnDestroy {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize
  protected readonly macroFileName: string = 'macros'

  public macros: Macro[] = []

  public readonly headers: AlbaTableHeader<Macro>[] = [
    {
      name: $localize`settings.macro.name`,
      sortCallback: (a: Macro, b: Macro): number => a.name.localeCompare(b.name),
    },
  ]

  private readonly unsubscribeSubject: Subject<void> = new Subject()

  constructor(
    private readonly macroStateService: MacroStateService,
    private readonly dialogService: DialogService,
    private readonly macroParser: MacroParser
  ) {}

  public ngOnInit(): void {
    this.subscribeForMacroObservable()
  }

  public deleteMacro(macro: Macro): void {
    this.dialogService.createConfirmDialog(
      $localize`macro-page.confirm-delete.title`,
      $localize`macro-page.confirm-delete.message`,
      $localize`global.delete.label`,
      () => this.macroStateService.deleteMacro(macro),
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  private subscribeForMacroObservable(): void {
    this.macroStateService
      .subscribeToMacros()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe(macros => (this.macros = macros))
  }

  public openCreateMacro(): void {
    this.dialogService.openSidebarDialog(EditMacroDialogComponent, (macro?: Macro) => {
      if (!macro) {
        return
      }
      this.macroStateService.createMacro(macro)
    })
  }

  public openEditMacro(macro: Macro): void {
    this.dialogService.openSidebarDialog(
      EditMacroDialogComponent,
      (macro?: Macro) => {
        if (!macro) {
          return
        }
        this.macroStateService.updateMacro(macro)
      },
      macro
    )
  }

  public saveImportedMacros(macros: Macro[]): void {
    macros.forEach(macro => {
      const macroAlreadyExist: boolean = this.macros.some(existingMacro => existingMacro.id === macro.id)
      if (macroAlreadyExist) {
        this.macroStateService.updateMacro(macro)
      } else {
        this.macroStateService.createMacro(macro)
      }
    })
  }

  public validateMacros(macros: Macro[]): boolean {
    try {
      return !!this.macroParser.parseMacros(macros)
    } catch {
      return false
    }
  }

  public ngOnDestroy(): void {
    this.unsubscribeSubject.next()
    this.unsubscribeSubject.unsubscribe()
  }
}
