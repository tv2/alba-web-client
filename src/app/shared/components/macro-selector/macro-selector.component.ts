import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core'
import { Macro } from '../../models/macro'
import { MacroStateService } from '../../../core/services/macro-state.service'
import { Subject, takeUntil } from 'rxjs'
import { KeyboardShortcutBinding, KeyboardShortcutBindingType } from '../../models/keyboard-shortcut-bindings'

@Component({
  selector: 'sofie-macro-selector',
  templateUrl: './macro-selector.component.html',
  styleUrls: ['./macro-selector.component.scss'],
})
export class MacroSelectorComponent implements OnInit, OnDestroy {
  @Input() public selectedMacro?: KeyboardShortcutBinding
  @Input() public disableHighlighting?: boolean
  @Output() public macroSelected: EventEmitter<KeyboardShortcutBinding> = new EventEmitter()

  public macros: Macro[] = []

  public macroSearchQuery: string = ''

  private readonly unsubscribeSubject: Subject<void> = new Subject()

  constructor(private readonly macroStateService: MacroStateService) {}

  public ngOnInit(): void {
    this.macroStateService
      .subscribeToMacros()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe(macros => {
        this.macros = macros
      })
  }

  public selectMacro(action: KeyboardShortcutBinding): void {
    this.selectedMacro = action
    this.macroSelected.emit(this.selectedMacro)
  }

  public doesMacroMatchSearchQuery(macro: KeyboardShortcutBinding): boolean {
    if (!this.macroSearchQuery) {
      return true
    }
    const lowerCasedSearchQuery: string = this.macroSearchQuery.toLowerCase()
    const doesNameMatch: boolean = macro.binding.name.toLowerCase().includes(lowerCasedSearchQuery)
    const isMacroSelected: boolean = !!this.selectedMacro && macro.binding.id === this.selectedMacro.binding.id
    return doesNameMatch || isMacroSelected
  }

  public isSelectedMacro(macro: KeyboardShortcutBinding): boolean {
    return !!this.selectedMacro && macro.binding.id === this.selectedMacro.binding.id
  }

  public getMacroShortcuts(): KeyboardShortcutBinding[] {
    return this.macros.map(macro => {
      return { bindingType: KeyboardShortcutBindingType.MACRO_BINDING, binding: macro }
    })
  }

  public ngOnDestroy(): void {
    this.unsubscribeSubject.next()
    this.unsubscribeSubject.unsubscribe()
  }
}
