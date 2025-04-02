import { Component, Input, OnChanges, OnInit, SimpleChange, SimpleChanges } from '@angular/core'
import { ActionStateService } from '../../services/action-state.service'
import { Tv2Binding, Tv2BindingType } from '../../models/tv2-action'
import { Logger } from '../../../core/abstractions/logger.service'
import { FormControl, FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms'
import { ActionArgumentSchemaType } from '../../models/action'

@Component({
  selector: 'sofie-action-picker',
  templateUrl: './action-picker.component.html',
  styleUrls: ['./action-picker.component.scss'],
})
export class ActionPickerComponent implements OnInit, OnChanges {
  protected readonly ActionArgumentSchemaType = ActionArgumentSchemaType

  @Input() public label: string
  @Input() public placeholder?: string

  @Input() public actionIdFormControl: FormControl
  @Input() public actionArgumentsFormControl: FormControl

  @Input() public errorMessage?: string
  @Input() public isRequired?: boolean

  public isShowingActionPicker: boolean

  public filteredActions: Tv2Binding[] = []
  public selectedAction: Tv2Binding | undefined
  private actions: Tv2Binding[] = []

  public inputId: string = 'inputId'

  public searchQueryForm: FormGroup
  private searchQueryFormControl: FormControl

  private readonly logger: Logger

  constructor(
    private readonly actionStateService: ActionStateService,
    private readonly formBuilder: NonNullableFormBuilder,
    logger: Logger
  ) {
    this.logger = logger.tag('ActionPicker')
  }

  public ngOnChanges(changes: SimpleChanges): void {
    const actionIdFormControlChange: SimpleChange | undefined = changes['actionIdFormControl']
    if (actionIdFormControlChange && actionIdFormControlChange.previousValue) {
      this.updateSelectedActionFromFormControl()
    }
  }

  public ngOnInit(): void {
    this.actionStateService
      .subscribeToSystemActions()
      .then(observable =>
        observable.subscribe(actions => {
          this.actions = actions as Tv2Binding[]
          this.updateFilteredActions('')
          this.updateSelectedActionFromFormControl()
        })
      )
      .catch(error => this.logger.data(error).error('Error while listening to Action events'))

    this.setupSearchQueryForm()
  }

  private updateFilteredActions(searchQuery: string): void {
    this.filteredActions = this.actions.filter(action => this.doesActionMatchSearchQuery(action, searchQuery))
  }

  private updateSelectedActionFromFormControl(): void {
    this.updateSelectedAction(this.actions.find(action => action.id === this.actionIdFormControl.value))
  }

  /**
   * Every time 'selectedAction' is updated or changed, we need to update the ActionArgumentFormControl.
   * To ensure this, we should only ever update 'selectedAction' through this method.
   */
  private updateSelectedAction(action: Tv2Binding | undefined): void {
    this.selectedAction = action
    this.updateActionArgumentsFormControl()
  }

  private setupSearchQueryForm(): void {
    this.searchQueryFormControl = this.formBuilder.control('')
    this.searchQueryFormControl.valueChanges.subscribe((searchQuery: string) => {
      this.updateFilteredActions(searchQuery)
    })
    this.searchQueryForm = this.formBuilder.group({
      searchQuery: this.searchQueryFormControl,
    })
  }

  private doesActionMatchSearchQuery(action: Tv2Binding, searchQuery: string): boolean {
    if (action.bindingType !== Tv2BindingType.ACTION_BINDING) {
      return false
    }

    if (searchQuery.length === 0) {
      return true
    }
    const lowerCasedSearchQuery: string = searchQuery.toLowerCase()
    const doesNameMatch: boolean = action.name.toLowerCase().includes(lowerCasedSearchQuery)
    const doesTypeMatch: boolean = action.metadata && action.metadata.contentType.toLowerCase().includes(lowerCasedSearchQuery)
    const isActionSelected: boolean = !!this.selectedAction && action.id === this.selectedAction.id

    return doesNameMatch || doesTypeMatch || isActionSelected
  }

  public toggleActionPicker(): void {
    this.isShowingActionPicker = !this.isShowingActionPicker
    if (this.isShowingActionPicker) {
      this.setupClickListener()
    }
  }

  private setupClickListener(): void {
    setTimeout(() => {
      document.addEventListener(
        'click',
        (event: MouseEvent) => {
          if ((event.target as Element).id === this.inputId) {
            this.setupClickListener()
            return
          }

          this.isShowingActionPicker = false
          this.resetSearchFilter()
        },
        { once: true }
      )
    })
  }

  private resetSearchFilter(): void {
    this.searchQueryFormControl.setValue('')
  }

  public selectAction(action: Tv2Binding): void {
    this.actionIdFormControl.setValue(action.id)
    this.updateSelectedAction(action)
  }

  private updateActionArgumentsFormControl(): void {
    if (this.doesSelectedActionHaveActionArguments()) {
      this.actionArgumentsFormControl.addValidators([Validators.required, Validators.min(1), Validators.minLength(1)])
    } else {
      this.actionArgumentsFormControl.clearValidators()
    }
    this.actionArgumentsFormControl.updateValueAndValidity()
  }

  public doesSelectedActionHaveActionArguments(): boolean {
    if (this.selectedAction?.bindingType !== Tv2BindingType.ACTION_BINDING) {
      return  false
    }

    return !!this.selectedAction?.argument
  }

  public getSelectedActionArgumentType(): ActionArgumentSchemaType | undefined {
    if (this.selectedAction?.bindingType !== Tv2BindingType.ACTION_BINDING) {
      return 
    }

    if (!this.selectedAction?.argument) {
      return
    }
    return this.selectedAction.argument.type
  }

  public get selectedActionErrorMessage(): string {
    if (this.selectedAction?.bindingType !== Tv2BindingType.ACTION_BINDING) {
      return ''
    }
    
    if (!this.selectedAction?.argument || this.actionArgumentsFormControl.value) {
      return ''
    }
    return $localize`${this.selectedAction?.argument?.name} action-selector.action-arguments.error`
  }

  public updateActionArguments(value: string | number): void {
    this.actionArgumentsFormControl.setValue(value)
    this.actionArgumentsFormControl.updateValueAndValidity()
  }

  public getActionArgumentsAsString(): string {
    return this.actionArgumentsFormControl.value as string
  }

  public getActionArgumentAsNumber(): number {
    return this.actionArgumentsFormControl.value as number
  }

  public getSelectedArgumentName(): string {
    if (this.selectedAction?.bindingType !== Tv2BindingType.ACTION_BINDING) {
      return  ''
    }
    return this.selectedAction?.argument?.name ?? ''
  }

  public getSelectedArgumentDescription(): string {
    if (this.selectedAction?.bindingType !== Tv2BindingType.ACTION_BINDING) {
      return  ''
    }
    return this.selectedAction?.argument?.description ?? ''
  }

}
