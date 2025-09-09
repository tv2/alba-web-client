import { Component, ElementRef, Input, OnChanges, OnInit, SimpleChange, SimpleChanges, ViewChild } from '@angular/core'
import { ActionStateService } from '../../services/action-state.service'
import { Tv2Action } from '../../models/tv2-action'
import { Logger } from '../../../core/abstractions/logger.service'
import { FormControl, FormGroup, NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms'
import { ActionArgumentSchemaType } from '../../models/action'
import { NgIf, NgFor, NgTemplateOutlet, NgSwitch, NgSwitchCase } from '@angular/common';
import { RequiredMarkComponent } from '../required-mark/required-mark.component';
import { ErrorMessageComponent } from '../error-message/error-message.component';
import { TextInputComponent } from '../text-input/text-input.component';
import { NumberInputComponent } from '../number-input/number-input.component';

@Component({
    selector: 'alba-action-picker',
    templateUrl: './action-picker.component.html',
    styleUrls: ['./action-picker.component.scss'],
    standalone: true,
    imports: [
        NgIf,
        RequiredMarkComponent,
        ReactiveFormsModule,
        NgFor,
        ErrorMessageComponent,
        NgTemplateOutlet,
        NgSwitch,
        NgSwitchCase,
        TextInputComponent,
        NumberInputComponent,
    ],
})
export class ActionPickerComponent implements OnInit, OnChanges {
  protected readonly ActionArgumentSchemaType = ActionArgumentSchemaType

  @Input() public label: string
  @Input() public placeholder?: string

  @Input() public actionIdFormControl: FormControl
  @Input() public actionArgumentsFormControl: FormControl

  @Input() public errorMessage?: string
  @Input() public isRequired?: boolean

  @ViewChild('searchActionInput')
  private readonly searchActionInput: ElementRef<HTMLInputElement>

  public isShowingActionPicker: boolean

  public filteredActions: Tv2Action[] = []
  public selectedAction: Tv2Action | undefined
  private actions: Tv2Action[] = []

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
          this.actions = actions as Tv2Action[]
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
  private updateSelectedAction(action: Tv2Action | undefined): void {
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

  private doesActionMatchSearchQuery(action: Tv2Action, searchQuery: string): boolean {
    if (searchQuery.length === 0) {
      return true
    }
    const lowerCasedSearchQuery: string = searchQuery.toLowerCase()
    const doesNameMatch: boolean = action.name.toLowerCase().includes(lowerCasedSearchQuery)
    const doesTypeMatch: boolean = action.metadata && action.metadata.playoutContent.type.toLowerCase().includes(lowerCasedSearchQuery)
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
      this.focusSearchField()
    })
  }

  private focusSearchField(): void {
    if (this.searchActionInput && this.searchActionInput.nativeElement) {
      this.searchActionInput.nativeElement.focus()
    }
  }

  private resetSearchFilter(): void {
    this.searchQueryFormControl.setValue('')
  }

  public selectAction(action: Tv2Action): void {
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
    return !!this.selectedAction?.argument
  }

  public getSelectedActionArgumentType(): ActionArgumentSchemaType | undefined {
    if (!this.selectedAction?.argument) {
      return
    }
    return this.selectedAction.argument.type
  }

  public get selectedActionErrorMessage(): string {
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
}
