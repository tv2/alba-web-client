import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { ActionStateService } from '../../services/action-state.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { Tv2Action } from '../../models/tv2-action'
import { ShortcutBinding, ShortcutBindingType } from '../../models/shortcut-bindings'

@Component({
  selector: 'sofie-action-selector',
  templateUrl: './action-selector.component.html',
  styleUrls: ['./action-selector.component.scss'],
})
export class ActionSelectorComponent implements OnInit {
  @Input() public selectedAction?: ShortcutBinding
  @Input() public disableHighlighting?: boolean
  @Output() public actionSelected: EventEmitter<ShortcutBinding> = new EventEmitter()

  private actions: Tv2Action[] = []

  public actionSearchQuery: string = ''

  private readonly logger: Logger

  constructor(
    private readonly actionStateService: ActionStateService,
    logger: Logger
  ) {
    this.logger = logger.tag('ActionSelector')
  }

  public ngOnInit(): void {
    this.actionStateService
      .subscribeToSystemActions()
      .then(observable => observable.subscribe(actions => (this.actions = actions as Tv2Action[])))
      .catch(error => this.logger.data(error).error('Error while listening to Action events'))
  }

  public selectAction(action: ShortcutBinding): void {
    this.selectedAction = action
    this.actionSelected.emit(this.selectedAction)
  }

  public doesActionMatchSearchQuery(action: ShortcutBinding): boolean {
    if (!this.actionSearchQuery) {
      return true
    }
    const lowerCasedSearchQuery: string = this.actionSearchQuery.toLowerCase()
    const doesNameMatch: boolean = action.binding.name.toLowerCase().includes(lowerCasedSearchQuery)
    const isActionSelected: boolean = !!this.selectedAction && action.binding.id === this.selectedAction.binding.id
    if (action.bindingType === ShortcutBindingType.ACTION_BINDING) {
      const doesTypeMatch = action.binding.metadata.contentType.toLowerCase().includes(lowerCasedSearchQuery)
      return doesNameMatch || doesTypeMatch || isActionSelected
    }
    return doesNameMatch || isActionSelected
  }

  public isSelectedAction(action: ShortcutBinding): boolean {
    return !!this.selectedAction && action.binding.id === this.selectedAction.binding.id
  }

  public getActionsAsKeyboardShorcuts(): ShortcutBinding[] {
    return this.actions.map(action => {
      return { bindingType: ShortcutBindingType.ACTION_BINDING, binding: action }
    })
  }
}
