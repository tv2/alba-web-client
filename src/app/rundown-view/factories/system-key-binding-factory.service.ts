import { Injectable } from '@angular/core'
import { Keys } from '../../keyboard/value-objects/key-binding'
import { StyledKeyBinding } from '../../keyboard/value-objects/styled-key-binding'
import { RundownService } from '../../core/abstractions/rundown.service'
import { Rundown } from '../../core/models/rundown'
import { DialogService } from '../../shared/services/dialog.service'
import { DialogColorScheme, DialogSeverity } from '../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { RundownNavigationService } from '../../shared/services/rundown-navigation.service'
import { RundownCursor } from '../../core/models/rundown-cursor'
import { Logger } from '../../core/abstractions/logger.service'
import { MiniShelfCycleService } from '../services/mini-shelf-cycle.service'
import { RundownMode } from '../../core/enums/rundown-mode'
import { DialogConfirmationService } from '../../shared/services/dialog-confirmation.service'
import { RundownStateService } from '../../core/services/rundown-state.service'

@Injectable()
export class SystemKeyBindingFactory {
  private readonly logger: Logger

  constructor(
    private readonly rundownService: RundownService,
    private readonly rundownStateService: RundownStateService,
    private readonly dialogService: DialogService,
    private readonly dialogConfirmationService: DialogConfirmationService,
    private readonly rundownNavigationService: RundownNavigationService,
    private readonly miniShelfCycleService: MiniShelfCycleService,
    logger: Logger
  ) {
    this.logger = logger.tag('KeyBindingFactory')
  }

  public createActiveRundownKeyBindings(rundownId: string): StyledKeyBinding[] {
    return [
      this.createRundownKeyBinding('Take', ['AnyEnter'], () => this.takeNext(rundownId)),
      this.createRundownKeyBinding('Reset Rundown', ['Escape'], () => this.resetRundown(rundownId)),
      this.createRundownKeyBinding('Deactivate Rundown', ['Control', 'Shift', 'Backquote'], () => this.deactivateRundown(rundownId)),
      this.createRundownKeyBinding('Set Segment above as next', ['Alt', 'ArrowUp'], () => this.setSegmentAboveNextAsNext(rundownId)),
      this.createRundownKeyBinding('Set Segment below as next', ['Alt', 'ArrowDown'], () => this.setSegmentBelowNextAsNext(rundownId)),
      this.createRundownKeyBinding('Set earlier Part as next', ['Alt', 'ArrowLeft'], () => this.setEarlierPartAsNext(rundownId)),
      this.createRundownKeyBinding('Set later Part as next', ['Alt', 'ArrowRight'], () => this.setLaterPartAsNext(rundownId)),
      this.createRundownKeyBinding('Cycle MiniShelf', ['Tab'], () => this.cycleMiniShelfForward(rundownId)),
      this.createRundownKeyBinding('Backward-cycle MiniShelf', ['Alt', 'Tab'], () => this.cycleMiniShelfBackward(rundownId)),
      this.createRundownKeyBinding('Backward-cycle MiniShelf', ['Control', 'Alt', 'Shift', 'Delete'], () => this.cycleMiniShelfBackward(rundownId)),
    ]
  }

  public createRehearsalRundownKeyBindings(rundownId: string): StyledKeyBinding[] {
    return [...this.createActiveRundownKeyBindings(rundownId), this.createRundownKeyBinding('Activate Rundown', ['Backquote'], () => this.activateRundown(rundownId))]
  }

  private activateRundown(rundownId: string): void {
    const rundown: Rundown | undefined = this.rundownStateService.getRundown(rundownId)
    if (!rundown) {
      this.logger.error(`Failed finding rundown with '${rundownId}' when trying to activate the rundown.`)
      return
    }
    if (rundown.mode === RundownMode.ACTIVE) {
      return
    }
    this.dialogConfirmationService.openActivateRundownDialog(rundown)
  }

  public createInactiveRundownKeyBindings(rundownId: string): StyledKeyBinding[] {
    return [this.createRundownKeyBinding('Activate Rundown', ['Backquote'], () => this.activateRundown(rundownId))]
  }

  private takeNext(rundownId: string): void {
    const rundown: Rundown | undefined = this.rundownStateService.getRundown(rundownId)
    if (!rundown) {
      this.logger.error(`Failed finding rundown with '${rundownId}' when trying to do a take next.`)
      return
    }
    if (rundown.mode === RundownMode.INACTIVE) {
      return
    }
    this.rundownService.takeNext(rundown.id).subscribe()
  }

  private resetRundown(rundownId: string): void {
    const rundown: Rundown | undefined = this.rundownStateService.getRundown(rundownId)
    if (!rundown) {
      this.logger.error(`Failed finding rundown with '${rundownId}' when trying to reset the rundown.`)
      return
    }
    this.dialogService.createConfirmDialog(
      rundown.name,
      'Are you sure you want to reset the Rundown?',
      'Reset',
      () => this.rundownService.reset(rundown.id).subscribe(),
      DialogColorScheme.DARK,
      DialogSeverity.INFO
    )
  }

  private deactivateRundown(rundownId: string): void {
    const rundown: Rundown | undefined = this.rundownStateService.getRundown(rundownId)
    if (!rundown) {
      this.logger.error(`Failed finding rundown with '${rundownId}' when trying to deactivate the rundown.`)
      return
    }
    if (rundown.mode === RundownMode.INACTIVE) {
      return
    }
    this.dialogService.createConfirmDialog(
      rundown.name,
      'Are you sure you want to deactivate the Rundown?\n\nThis will clear the outputs.',
      'Deactivate',
      () => this.rundownService.deactivate(rundown.id).subscribe(),
      DialogColorScheme.DARK,
      DialogSeverity.DANGER
    )
  }

  private setSegmentAboveNextAsNext(rundownId: string): void {
    const rundown: Rundown | undefined = this.rundownStateService.getRundown(rundownId)
    if (!rundown) {
      this.logger.error(`Failed finding rundown with '${rundownId}' when trying to set segment above as next.`)
      return
    }
    try {
      const cursor: RundownCursor = this.rundownNavigationService.getRundownCursorForNearestValidSegmentBeforeSegmentMarkedAsNext(rundown)
      this.rundownService.setNext(rundown.id, cursor.segmentId, cursor.partId).subscribe()
    } catch (error) {
      this.logger.data(error).warn('Failed setting segment above as next.')
    }
  }

  private setSegmentBelowNextAsNext(rundownId: string): void {
    const rundown: Rundown | undefined = this.rundownStateService.getRundown(rundownId)
    if (!rundown) {
      this.logger.error(`Failed finding rundown with '${rundownId}' when trying to set segment below as next.`)
      return
    }
    if (rundown.mode === RundownMode.INACTIVE) {
      return
    }
    try {
      const cursor: RundownCursor = this.rundownNavigationService.getRundownCursorForNearestValidSegmentAfterSegmentMarkedAsNext(rundown)
      this.rundownService.setNext(rundown.id, cursor.segmentId, cursor.partId).subscribe()
    } catch (error) {
      this.logger.data(error).warn('Failed setting segment below as next.')
    }
  }

  private setEarlierPartAsNext(rundownId: string): void {
    const rundown: Rundown | undefined = this.rundownStateService.getRundown(rundownId)
    if (!rundown) {
      this.logger.error(`Failed finding rundown with '${rundownId}' when trying to set earlier part as next.`)
      return
    }
    if (rundown.mode === RundownMode.INACTIVE) {
      return
    }
    try {
      const cursor: RundownCursor = this.rundownNavigationService.getRundownCursorForNearestValidPartBeforePartMarkedAsNext(rundown)
      this.rundownService.setNext(rundown.id, cursor.segmentId, cursor.partId).subscribe()
    } catch (error) {
      this.logger.data(error).warn('Failed setting a earlier part as next.')
    }
  }

  private setLaterPartAsNext(rundownId: string): void {
    const rundown: Rundown | undefined = this.rundownStateService.getRundown(rundownId)
    if (!rundown) {
      this.logger.error(`Failed finding rundown with '${rundownId}' when trying to set later part as next.`)
      return
    }
    if (rundown.mode === RundownMode.INACTIVE) {
      return
    }
    try {
      const cursor: RundownCursor = this.rundownNavigationService.getRundownCursorForNearestValidPartAfterPartMarkedAsNext(rundown)
      this.rundownService.setNext(rundown.id, cursor.segmentId, cursor.partId).subscribe()
    } catch (error) {
      this.logger.data(error).warn('Failed setting a later part as next.')
    }
  }

  private cycleMiniShelfForward(rundownId: string): void {
    const rundown: Rundown | undefined = this.rundownStateService.getRundown(rundownId)
    if (!rundown) {
      this.logger.error(`Failed finding rundown with '${rundownId}' when trying to cycle mini shelf forward.`)
      return
    }
    this.miniShelfCycleService.cycleMiniShelfForward(rundown)
  }

  private cycleMiniShelfBackward(rundownId: string): void {
    const rundown: Rundown | undefined = this.rundownStateService.getRundown(rundownId)
    if (!rundown) {
      this.logger.error(`Failed finding rundown with '${rundownId}' when trying to cycle mini shelf backward.`)
      return
    }
    this.miniShelfCycleService.cycleMiniShelfBackward(rundown)
  }

  public createRundownKeyBinding(label: string, keys: Keys, onMatched: () => void): StyledKeyBinding {
    return {
      keys,
      label,
      onMatched,
      shouldMatchOnKeyRelease: true,
      useExclusiveMatching: true,
      useOrderedMatching: false,
    }
  }
}
