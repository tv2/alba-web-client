import { ChangeDetectionStrategy, Component, Input } from '@angular/core'
import { RundownService } from '../../../core/abstractions/rundown.service'
import { Rundown } from '../../../core/models/rundown'
import { DialogService } from '../../../shared/services/dialog.service'
import { ContextMenuOption } from '../../../shared/models/context-menu-option'
import { DialogColorScheme, DialogSeverity } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { RundownMode } from '../../../core/enums/rundown-mode'
import { DialogConfirmationService } from '../../../shared/services/dialog-confirmation.service'
import { ContextMenuComponent } from '../../../shared/components/context-menu/context-menu.component';

@Component({
    selector: 'alba-rundown-header-context-menu',
    templateUrl: './rundown-header-context-menu.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [ContextMenuComponent],
})
export class RundownHeaderContextMenuComponent {
  @Input()
  public rundown: Rundown

  @Input()
  public shortenedRundownName: string

  private readonly contextMenuOptionsForInactiveRundown: ContextMenuOption[] = [
    {
      label: 'Activate (On Air)',
      contextAction: (): void => this.dialogConfirmationService.openActivateRundownDialog(this.rundown),
    },
    {
      label: 'Rehearse',
      contextAction: (): void => this.dialogConfirmationService.openRehearsalRundownDialog(this.rundown),
    },
    {
      label: 'Reingest data',
      contextAction: (): void => this.reingestData(),
    },
  ]

  private readonly contextMenuOptionsForActiveRundown: ContextMenuOption[] = [
    {
      label: 'Deactivate',
      contextAction: (): void => this.openDeactivateRundownDialog(),
    },
    {
      label: 'Take',
      contextAction: (): void => this.take(),
    },
    {
      label: 'Reset Rundown',
      contextAction: (): void => this.openResetRundownDialog(),
    },
    {
      label: 'Reingest data',
      contextAction: (): void => this.reingestData(),
    },
  ]

  private readonly contextMenuOptionsForRehearseRundown: ContextMenuOption[] = [
    {
      label: 'Activate (On Air)',
      contextAction: (): void => this.dialogConfirmationService.openActivateRundownDialog(this.rundown),
    },
    ...this.contextMenuOptionsForActiveRundown,
  ]

  public get contextMenuOptions(): ContextMenuOption[] {
    switch (this.rundown.mode) {
      case RundownMode.ACTIVE:
        return this.contextMenuOptionsForActiveRundown
      case RundownMode.REHEARSAL:
        return this.contextMenuOptionsForRehearseRundown
      default:
        return this.contextMenuOptionsForInactiveRundown
    }
  }

  constructor(
    private readonly rundownService: RundownService,
    private readonly dialogService: DialogService,
    private readonly dialogConfirmationService: DialogConfirmationService
  ) {}

  public openDeactivateRundownDialog(): void {
    this.dialogService.createConfirmDialog(
      this.rundown.name,
      'Are you sure you want to deactivate the Rundown?\n\nThis will clear the outputs.',
      'Deactivate',
      () => this.deactivateRundown(),
      DialogColorScheme.DARK,
      DialogSeverity.DANGER
    )
  }

  private deactivateRundown(): void {
    this.rundownService.deactivate(this.rundown.id).subscribe()
  }

  private take(): void {
    this.rundownService.takeNext(this.rundown.id).subscribe()
  }

  public openResetRundownDialog(): void {
    this.dialogService.createConfirmDialog(this.rundown.name, 'Are you sure you want to reset the Rundown?', 'Reset', () => this.resetRundown(), DialogColorScheme.DARK, DialogSeverity.INFO)
  }

  private resetRundown(): void {
    this.rundownService.reset(this.rundown.id).subscribe()
  }

  public reingestData(): void {
    this.rundownService.reingest(this.rundown.id).subscribe()
  }
}
