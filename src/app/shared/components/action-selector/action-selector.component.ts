import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { ActionStateService } from '../../services/action-state.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { Tv2Action, Tv2ActionBinding, Tv2Binding, Tv2BindingType } from '../../models/tv2-action'

@Component({
  selector: 'sofie-action-selector',
  templateUrl: './action-selector.component.html',
  styleUrls: ['./action-selector.component.scss'],
})
export class ActionSelectorComponent implements OnInit {
  @Input() public selectedAction?: Tv2Binding
  @Input() public disableHighlighting?: boolean
  @Output() public actionSelected: EventEmitter<Tv2Binding> = new EventEmitter()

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

  public selectAction(action: Tv2Binding): void {
    if (action.bindingType !== Tv2BindingType.ACTION_BINDING) {
      throw new Error('Expects that binding is of type Tv2ActionBinding')
    }
    this.selectedAction = action
    this.actionSelected.emit(this.selectedAction)
  }

  public doesActionMatchSearchQuery(action: Tv2Binding): boolean {
    if (action.bindingType !== Tv2BindingType.ACTION_BINDING) {
      return false
    }


    if (!this.actionSearchQuery) {
      return true
    }
    const lowerCasedSearchQuery: string = this.actionSearchQuery.toLowerCase()
    const doesNameMatch: boolean = action.binding.name.toLowerCase().includes(lowerCasedSearchQuery)
    const doesTypeMatch = action.binding.metadata.contentType.toLowerCase().includes(lowerCasedSearchQuery)
    const isActionSelected: boolean = !!this.selectedAction && action.binding.id === this.selectedAction.binding.id

    return doesNameMatch || doesTypeMatch || isActionSelected
  }

  public isSelectedAction(action: Tv2Binding): boolean {
    return !!this.selectedAction && action.binding.id === this.selectedAction.binding.id
  }

  public getBindings(): Tv2Binding[] {
    return this.actions.map((action)=> new Tv2ActionBinding(action))
  }
}
