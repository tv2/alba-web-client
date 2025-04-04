import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core'
import { Logger } from '../../../core/abstractions/logger.service'
import { Tv2Binding, Tv2BindingType, Tv2Macro } from '../../models/tv2-action'
import { MacroStateService } from '../../../core/services/macro-state.service'
import { Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'sofie-macro-selector',
  templateUrl: './macro-selector.component.html',
  styleUrls: ['./macro-selector.component.scss'],
})
export class MacroSelectorComponent implements OnInit, OnDestroy {
  @Input() public selectedMacro?: Tv2Binding
  @Input() public disableHighlighting?: boolean
  @Output() public macroSelected: EventEmitter<Tv2Binding> = new EventEmitter()

  public macros: Tv2Macro[] = []

  public macroSearchQuery: string = ''

  private readonly logger: Logger

  private readonly unsubscribeSubject: Subject<void> = new Subject()

  constructor(
    private readonly macroStateService: MacroStateService,
    logger: Logger
  ) {
    this.logger = logger.tag('MacroSelector')
  }

  public ngOnInit(): void {
    this.logger.debug('Initialize macro selector')
    this.macroStateService
      .subscribeToMacros()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe(macros => {
        this.macros = macros
      })
  }

  public selectMacro(action: Tv2Binding): void {
    this.selectedMacro = action
    this.macroSelected.emit(this.selectedMacro)
  }

  public doesMacroMatchSearchQuery(action: Tv2Binding): boolean {
    if (!this.macroSearchQuery) {
      return true
    }
    const lowerCasedSearchQuery: string = this.macroSearchQuery.toLowerCase()
    const doesNameMatch: boolean = action.binding.name.toLowerCase().includes(lowerCasedSearchQuery)
    const isActionSelected: boolean = !!this.selectedMacro && action.binding.id === this.selectedMacro.binding.id
    return doesNameMatch || isActionSelected
  }

  public isSelectedMacro(action: Tv2Binding): boolean {
    return !!this.selectedMacro && action.binding.id === this.selectedMacro.binding.id
  }

  public getBindings(): Tv2Binding[] {
    return this.macros.map(macro => {
      return { bindingType: Tv2BindingType.MACRO_BINDING, binding: macro }
    })
  }

  public ngOnDestroy(): void {
    this.unsubscribeSubject.next()
    this.unsubscribeSubject.unsubscribe()
  }
}
