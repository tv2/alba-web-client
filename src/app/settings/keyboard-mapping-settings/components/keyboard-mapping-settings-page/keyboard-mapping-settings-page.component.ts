import { Logger } from 'src/app/core/abstractions/logger.service'
import { Component, OnDestroy, OnInit } from '@angular/core'
import { Trigger } from 'src/app/shared/models/trigger'
import { TriggerStateService } from 'src/app/core/services/trigger-state.service'
import { Subject, takeUntil } from 'rxjs'
import { Tv2PartAction } from 'src/app/shared/models/tv2-action'
import { ActionStateService } from 'src/app/shared/services/action-state.service'
import { AlbaTableHeader, SortDirection, TableComponent } from '../../../../shared/components/table/table.component'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { DialogService } from '../../../../shared/services/dialog.service'
import { TriggerService } from '../../../../shared/abstractions/trigger.service'
import { NotificationService } from '../../../../shared/services/notification.service'
import { TriggerParser } from '../../../../shared/abstractions/trigger-parser.service'
import { FormatKeyboardKeysPipe } from '../../../../shared/pipes/format-keyboard-keys.pipe'
import { EditKeyboardMappingDialogComponent } from '../edit-keyboard-mapping-dialog/edit-keyboard-mapping-dialog.component'
import { DialogColorScheme, DialogSeverity } from 'src/app/shared/components/confirmation-dialog/confirmation-dialog.component'
import { EditKeyboardMappingResponse } from '../edit-keyboard-mapping/edit-keyboard-mapping.component'
import { PartActionType } from '../../../../shared/models/action-type'
import { TriggerType } from '../../../../shared/enums/trigger-type'
import { KeyboardMapping, KeyboardMappingType } from '../../model/keyboard-mapping'
import { Macro } from '../../../../shared/models/macro'
import { MacroStateService } from '../../../../core/services/macro-state.service'
import { PlayoutContentType } from '../../../../core/enums/playout-content-type'
import { KeyboardKeyComparer } from '../../../../shared/services/keyboard-key-comparer.service'
import { PageComponent } from '../../../../shared/components/page/page.component';
import { NgIf } from '@angular/common';
import { CardComponent } from '../../../../shared/components/card/card.component';
import { TextInputComponent } from '../../../../shared/components/text-input/text-input.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { JsonExportButtonComponent } from '../../../../shared/components/json-export-button/json-export-button.component';
import { JsonImportButtonComponent } from '../../../../shared/components/json-import-button/json-import-button.component';
import { RoundedBoxComponent } from '../../../../shared/components/rounded-box/rounded-box.component';
import { IconButtonComponent } from '../../../../shared/components/icon-button/icon-button.component';
import { LoadingComponent } from '../../../../shared/components/loading/loading.component';
import { PlayoutContentColorClassPipe } from '../../../../shared/pipes/playout-content-color-class.pipe';

@Component({
    selector: 'alba-keyboard-mapping-settings-page',
    templateUrl: './keyboard-mapping-settings-page.component.html',
    standalone: true,
    imports: [
        PageComponent,
        NgIf,
        CardComponent,
        TextInputComponent,
        SpacerComponent,
        ButtonGroupComponent,
        ButtonComponent,
        JsonExportButtonComponent,
        JsonImportButtonComponent,
        TableComponent,
        RoundedBoxComponent,
        IconButtonComponent,
        LoadingComponent,
        PlayoutContentColorClassPipe,
    ],
})
export class KeyboardMappingSettingsPageComponent implements OnInit, OnDestroy {
  protected readonly KeyboardMappingType = KeyboardMappingType
  protected readonly IconSize = IconSize
  protected readonly Icon = Icon
  protected readonly keyboardMappingsFileName: string = 'keyboard-mappings'

  public keyboardMappings: KeyboardMapping[]

  public selectedKeyboardMappings: Set<KeyboardMapping> = new Set()

  public readonly headers: AlbaTableHeader<KeyboardMapping>[] = [
    {
      name: 'Label',
      sortCallback: (a: KeyboardMapping, b: KeyboardMapping): number => a.trigger.data.label.localeCompare(b.trigger.data.label),
      sortDirection: SortDirection.DESC,
    },
    {
      name: 'Shortcut',
      sortCallback: (a: KeyboardMapping, b: KeyboardMapping): number => this.keyboardKeyComparer.compareKeys(a.trigger.data.keys, b.trigger.data.keys),
    },
    {
      name: 'Action/Macro',
      sortCallback: (a: KeyboardMapping, b: KeyboardMapping): number => this.getKeyboardMappingName(a).localeCompare(this.getKeyboardMappingName(b)),
    },
  ]

  public searchQuery: string

  public actions: Tv2PartAction[]
  public macros: Macro[]

  private readonly unsubscribeSubject: Subject<void> = new Subject()

  constructor(
    private readonly triggerStateService: TriggerStateService,
    private readonly triggerService: TriggerService,
    private readonly triggerParser: TriggerParser,
    private readonly actionStateService: ActionStateService,
    private readonly macroStateService: MacroStateService,
    private readonly dialogService: DialogService,
    private readonly notificationService: NotificationService,
    private readonly formatKeysPipe: FormatKeyboardKeysPipe,
    private readonly keyboardKeyComparer: KeyboardKeyComparer,
    private readonly logger: Logger
  ) {}

  public ngOnInit(): void {
    this.actionStateService
      .subscribeToSystemActions()
      .then(observable => observable.subscribe(actions => (this.actions = actions as Tv2PartAction[])).unsubscribe())
      .then(() => this.subscribeForTriggerObservable())
      .catch(error => this.logger.data(error).error('Error while listening to Action events'))

    this.macroStateService
      .subscribeToMacros()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe(macros => (this.macros = macros))
  }

  private subscribeForTriggerObservable(): void {
    this.triggerStateService
      .getTriggerObservable()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe(triggers => (this.keyboardMappings = this.mapTriggersToKeyboardMappings(triggers)))
  }

  private mapTriggersToKeyboardMappings(triggers: Trigger[]): KeyboardMapping[] {
    return triggers.map(trigger => {
      switch (trigger.type) {
        case TriggerType.ACTION: {
          return {
            type: KeyboardMappingType.ACTION,
            trigger,
            action: this.actions.find(action => action.id === trigger.actionId) ?? this.createUnknownAction(),
          }
        }
        case TriggerType.MACRO: {
          return {
            type: KeyboardMappingType.MACRO,
            trigger,
            macro: this.macros.find(macro => macro.id === trigger.macroId) ?? this.createUnknownMacro(),
          }
        }
      }
    })
  }

  private createUnknownAction(): Tv2PartAction {
    return {
      id: 'UNKNOWN',
      name: 'UNKNOWN',
      rank: 0,
      type: PartActionType.INSERT_PART_AS_NEXT,
      metadata: {
        playoutContent: {
          type: PlayoutContentType.UNKNOWN,
        },
      },
    }
  }

  private createUnknownMacro(): Macro {
    return {
      id: 'UNKNOWN',
      name: 'UNKNOWN',
      operations: [],
    }
  }

  public deleteKeyboardMapping(trigger: KeyboardMapping): void {
    this.dialogService.createConfirmDialog(
      $localize`global.delete.label`,
      $localize`keyboard-mapping.delete.confirmation`,
      $localize`global.delete.label`,
      () => {
        const index: number = this.keyboardMappings.indexOf(trigger)
        if (index < 0) {
          return
        }
        this.keyboardMappings.splice(index, 1)

        this.triggerService.deleteTrigger(trigger.trigger.id).subscribe()
        this.notificationService.createInfoNotification($localize`keyboard-mapping-settings-page.delete-keyboard-mapping.success`)
      },
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  public duplicateKeyboardMapping(keyboardMapping: KeyboardMapping): void {
    const index: number = this.keyboardMappings.indexOf(keyboardMapping)
    if (index < 0) {
      return
    }
    const duplicatedTriggerFromKeyboardMapping: Trigger = {
      ...keyboardMapping.trigger,
      id: '', // Will be set by the backend
    }

    this.triggerService.createTrigger(duplicatedTriggerFromKeyboardMapping).subscribe()
    this.notificationService.createInfoNotification($localize`keyboard-mapping-settings-page.duplicate-keyboard-mapping.success`)
  }

  public openCreateKeyboardMapping(): void {
    this.dialogService.openSidebarDialog(EditKeyboardMappingDialogComponent, (createdKeyboardMappingResponse?: EditKeyboardMappingResponse) => {
      if (!createdKeyboardMappingResponse) {
        return
      }
      this.triggerService.createTrigger(createdKeyboardMappingResponse.keyboardMapping.trigger).subscribe()
      this.notificationService.createInfoNotification($localize`keyboard-mapping-settings-page.create-keyboard-mapping.success`)
      if (!createdKeyboardMappingResponse.shouldClose) {
        this.openCreateKeyboardMapping()
      }
    })
  }

  public openEditKeyboardMapping(keyboardMapping: KeyboardMapping): void {
    this.dialogService.openSidebarDialog(
      EditKeyboardMappingDialogComponent,
      (updatedKeyboardMappingResponse?: EditKeyboardMappingResponse) => {
        if (!updatedKeyboardMappingResponse) {
          return
        }
        this.triggerService.updateTrigger(updatedKeyboardMappingResponse.keyboardMapping.trigger).subscribe()
        this.notificationService.createInfoNotification($localize`keyboard-mapping-settings-page.update-keyboard-mapping.success`)
      },
      keyboardMapping
    )
  }

  public getTriggersFromKeyboardMappings(): Trigger[] {
    return this.keyboardMappings.map(keyboardMapping => keyboardMapping.trigger)
  }

  public triggersUploaded(triggers: Trigger[]): void {
    Promise.all(
      triggers.map(trigger => {
        const triggerAlreadyExist: boolean = this.keyboardMappings.some(triggerWithAction => triggerWithAction.trigger.id === trigger.id)
        if (!this.actions.some(action => action.id === this.getTriggerTypeId(trigger))) {
          return
        }
        return triggerAlreadyExist ? this.triggerService.updateTrigger(trigger).subscribe() : this.triggerService.createTrigger(trigger).subscribe()
      })
    )
      .then(() => {
        if (this.doesTriggersHaveInvalidActions(triggers)) {
          this.notificationService.createWarningNotification($localize`keyboard-mapping-settings-page-import-keyboard-mappings.actions-missing`)
          return
        }
        this.notificationService.createInfoNotification($localize`keyboard-mapping-settings-page.import-keyboard-mappings.success`)
      })
      .catch(error => {
        this.logger.data(error).error('Failed importing one or more keyboard mappings.')
        this.notificationService.createErrorNotification($localize`keyboard-mapping-settings-page.import-keyboard-mappings.failure`)
      })
  }

  private doesTriggersHaveInvalidActions(triggers: Trigger[]): boolean {
    return triggers.some(trigger => {
      return !this.actions.some(action => action.id === this.getTriggerTypeId(trigger))
    })
  }

  private getTriggerTypeId(trigger: Trigger): string {
    switch (trigger.type) {
      case TriggerType.ACTION:
        return trigger.actionId
      case TriggerType.MACRO:
        return trigger.macroId
    }
  }

  public validateTriggers(triggers: Trigger[]): boolean {
    try {
      return !!this.triggerParser.parseTriggers(triggers)
    } catch {
      return false
    }
  }

  public deleteSelectedKeyboardMapping(): void {
    this.dialogService.createConfirmDialog(
      $localize`global.delete.label`,
      $localize`keyboard-mapping.delete-selected.confirmation`,
      $localize`global.delete.label`,
      () => {
        const triggerIdsToBeDeleted: string[] = this.keyboardMappings.filter(keyboardMapping => this.selectedKeyboardMappings.has(keyboardMapping)).map(keyboardMapping => keyboardMapping.trigger.id)

        this.selectedKeyboardMappings.clear()

        Promise.all(triggerIdsToBeDeleted.map(id => this.triggerService.deleteTrigger(id).subscribe()))
          .then(() => this.notificationService.createInfoNotification($localize`keyboard-mapping-settings-page.delete-all-keyboard-mappings.success ${triggerIdsToBeDeleted.length}`))
          .catch(error => {
            this.logger.data(error).error('Failed deleting one or more of teh selected keyboard mappings.')
            this.notificationService.createErrorNotification($localize`keyboard-mapping-settings-page.delete-all-keyboard-mappings.fail`)
          })
      },
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  public doesKeyboardMappingMatchSearchQuery(keyboardMapping: KeyboardMapping): boolean {
    if (!this.searchQuery) {
      return true
    }

    const lowerCasedQuery: string = this.searchQuery.toLowerCase()
    const doesLabelMatchQuery: boolean = keyboardMapping.trigger.data.label.toLowerCase().includes(lowerCasedQuery)
    const doesShortcutMatchQuery: boolean = this.getShortcutName(keyboardMapping).toLowerCase().includes(lowerCasedQuery)
    const doesActionNameMatchQuery: boolean = keyboardMapping.type === KeyboardMappingType.ACTION && keyboardMapping.action.name.toLowerCase().includes(lowerCasedQuery)

    return doesLabelMatchQuery || doesShortcutMatchQuery || doesActionNameMatchQuery
  }

  public getKeyboardMappingName(keyboardMapping: KeyboardMapping): string {
    if (keyboardMapping.trigger.data.label) {
      return keyboardMapping.trigger.data.label
    }

    switch (keyboardMapping.type) {
      case KeyboardMappingType.ACTION: {
        return keyboardMapping.action.name
      }
      case KeyboardMappingType.MACRO: {
        return keyboardMapping.macro.name
      }
      default: {
        return ''
      }
    }
  }

  public getShortcutName(keyboardMapping: KeyboardMapping): string {
    return this.formatKeysPipe.transform(keyboardMapping.trigger.data.keys)
  }

  public ngOnDestroy(): void {
    this.unsubscribeSubject.next()
    this.unsubscribeSubject.unsubscribe()
  }
}
