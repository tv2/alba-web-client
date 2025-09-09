import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { ActionStateService } from '../../services/action-state.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { Tv2Action } from '../../models/tv2-action'
import { TextInputComponent } from '../text-input/text-input.component';
import { NgFor, NgIf } from '@angular/common';
import { ActionBoxComponent } from '../action-box/action-box.component';

@Component({
    selector: 'alba-action-selector',
    templateUrl: './action-selector.component.html',
    styleUrls: ['./action-selector.component.scss'],
    standalone: true,
    imports: [
        TextInputComponent,
        NgFor,
        NgIf,
        ActionBoxComponent,
    ],
})
export class ActionSelectorComponent implements OnInit {
  @Input() public selectedAction?: Tv2Action
  @Input() public disableHighlighting?: boolean
  @Output() public actionSelected: EventEmitter<Tv2Action> = new EventEmitter()

  public actions: Tv2Action[] = []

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

  public selectAction(action: Tv2Action): void {
    this.selectedAction = action
    this.actionSelected.emit(this.selectedAction)
  }

  public doesActionMatchSearchQuery(action: Tv2Action): boolean {
    if (!this.actionSearchQuery) {
      return true
    }
    const lowerCasedSearchQuery: string = this.actionSearchQuery.toLowerCase()
    const doesNameMatch: boolean = action.name.toLowerCase().includes(lowerCasedSearchQuery)
    const doesTypeMatch: boolean = action.metadata.playoutContent.type.toLowerCase().includes(lowerCasedSearchQuery)
    const isActionSelected: boolean = !!this.selectedAction && action.id === this.selectedAction.id

    return doesNameMatch || doesTypeMatch || isActionSelected
  }

  public isSelectedAction(action: Tv2Action): boolean {
    return !!this.selectedAction && action.id === this.selectedAction.id
  }
}
