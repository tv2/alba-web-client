import { Component, OnDestroy, OnInit } from '@angular/core'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { Macro } from '../../../../shared/models/macro'
import { Subject, takeUntil } from 'rxjs'
import { MacroStateService } from '../../../../core/services/macro-state.service'
import { SofieTableHeader } from '../../../../shared/components/table/table.component'
import { DialogService } from '../../../../shared/services/dialog.service'
import { EditMacroDialogComponent } from '../edit-macro-dialog/edit-macro-dialog.component'
import { DialogColorScheme, DialogSeverity } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component'

@Component({
  selector: 'sofie-macros',
  templateUrl: './macros.component.html',
})
export class MacrosComponent implements OnInit, OnDestroy {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize
  public macros: Macro[] = []

  public readonly headers: SofieTableHeader<Macro>[] = [
    {
      name: $localize`settings.macro.name`,
      sortCallback: (a: Macro, b: Macro): number => `${a.name}-${a.name}`.localeCompare(`${b.name}-${b.name}`),
    },
  ]

  private readonly unsubscribeSubject: Subject<void> = new Subject()

  constructor(
    private readonly macroStateService: MacroStateService,
    private readonly dialogService: DialogService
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

  public ngOnDestroy(): void {
    this.unsubscribeSubject.next()
    this.unsubscribeSubject.unsubscribe()
  }
}
