import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { ActionStateService } from '../../services/action-state.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { Tv2Binding, Tv2BindingType } from '../../models/tv2-action'

@Component({
  selector: 'sofie-action-selector',
  templateUrl: './action-selector.component.html',
  styleUrls: ['./action-selector.component.scss'],
})
export class ActionSelectorComponent implements OnInit {
  @Input() public selectedAction?: Tv2Binding
  @Input() public disableHighlighting?: boolean
  @Output() public actionSelected: EventEmitter<Tv2Binding> = new EventEmitter()

  public actions: Tv2Binding[] = []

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
      .then(observable => observable.subscribe(actions => (this.actions = actions as Tv2Binding[])))
      .catch(error => this.logger.data(error).error('Error while listening to Action events'))
  }

  public selectAction(action: Tv2Binding): void {
    this.selectedAction = action
    this.actionSelected.emit(this.selectedAction)
  }

  public doesActionMatchSearchQuery(action: Tv2Binding): boolean {

    if (!this.actionSearchQuery) {
      return true
    }
    const lowerCasedSearchQuery: string = this.actionSearchQuery.toLowerCase()
    const doesNameMatch: boolean = action.name.toLowerCase().includes(lowerCasedSearchQuery)
    let doesTypeMatch = false
    if (action.bindingType === Tv2BindingType.ACTION_BINDING) {
      doesTypeMatch = action.metadata.contentType.toLowerCase().includes(lowerCasedSearchQuery)
    }
    const isActionSelected: boolean = !!this.selectedAction && action.id === this.selectedAction.id

    return doesNameMatch || doesTypeMatch || isActionSelected
  }

  public isSelectedAction(action: Tv2Binding): boolean {
    return !!this.selectedAction && action.id === this.selectedAction.id
  }
}
