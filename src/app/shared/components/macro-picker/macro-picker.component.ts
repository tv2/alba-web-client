import { Component, ElementRef, Input, OnChanges, OnDestroy, OnInit, SimpleChange, SimpleChanges, ViewChild } from '@angular/core'
import { MacroStateService } from '../../../core/services/macro-state.service'
import { FormControl, FormGroup, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms'
import { Macro } from '../../models/macro'
import { Subject, takeUntil } from 'rxjs'
import { NgIf, NgFor } from '@angular/common';
import { RequiredMarkComponent } from '../required-mark/required-mark.component';
import { ErrorMessageComponent } from '../error-message/error-message.component';

@Component({
    selector: 'alba-macro-picker',
    templateUrl: './macro-picker.component.html',
    styleUrls: ['./macro-picker.component.scss'],
    standalone: true,
    imports: [
        NgIf,
        RequiredMarkComponent,
        ReactiveFormsModule,
        NgFor,
        ErrorMessageComponent,
    ],
})
export class MacroPickerComponent implements OnInit, OnChanges, OnDestroy {
  @Input() public label: string
  @Input() public placeholder?: string

  @Input() public macroIdFormControl: FormControl

  @Input() public errorMessage?: string
  @Input() public isRequired: boolean

  @ViewChild('searchMacroInput')
  private readonly searchMacroInput: ElementRef<HTMLInputElement>

  public isShowingMacroPicker: boolean

  public filteredMacros: Macro[] = []
  public selectedMacro: Macro | undefined
  private macros: Macro[] = []

  public inputId: string = 'inputId'

  public searchQueryForm: FormGroup
  private searchQueryFormControl: FormControl

  private readonly unsubscribeSubject: Subject<void> = new Subject()

  constructor(
    private readonly macroStateService: MacroStateService,
    private readonly formBuilder: NonNullableFormBuilder
  ) {}

  public ngOnChanges(changes: SimpleChanges): void {
    const macroIdFormControlChange: SimpleChange | undefined = changes['macroIdFormControl']
    if (macroIdFormControlChange && macroIdFormControlChange.previousValue) {
      this.updateSelectedMacroFromFormControl()
    }
  }

  public ngOnInit(): void {
    this.macroStateService
      .subscribeToMacros()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe(macros => {
        this.macros = macros
        this.updateFilteredMacros('')
        this.updateSelectedMacroFromFormControl()
      })

    this.setupSearchQueryForm()
  }

  private updateFilteredMacros(searchQuery: string): void {
    this.filteredMacros = this.macros.filter(macro => this.doesMacroMatchSearchQuery(macro, searchQuery))
  }

  private updateSelectedMacroFromFormControl(): void {
    this.selectedMacro = this.macros.find(macro => macro.id === this.macroIdFormControl.value)
  }

  private doesMacroMatchSearchQuery(macro: Macro, searchQuery: string): boolean {
    if (searchQuery.length === 0) {
      return true
    }
    const lowerCasedSearchQuery: string = searchQuery.toLowerCase()
    const doesNameMatch: boolean = macro.name.toLowerCase().includes(lowerCasedSearchQuery)
    const isMacroSelected: boolean = !!this.selectedMacro && macro.id === this.selectedMacro.id

    return doesNameMatch || isMacroSelected
  }

  private setupSearchQueryForm(): void {
    this.searchQueryFormControl = this.formBuilder.control('')
    this.searchQueryFormControl.valueChanges.subscribe((searchQuery: string) => this.updateFilteredMacros(searchQuery))
    this.searchQueryForm = this.formBuilder.group({
      searchQuery: this.searchQueryFormControl,
    })
  }

  public toggleMacroPicker(): void {
    this.isShowingMacroPicker = !this.isShowingMacroPicker
    if (this.isShowingMacroPicker) {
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

          this.isShowingMacroPicker = false
          this.resetSearchFilter()
        },
        { once: true }
      )
      this.focusSearchField()
    })
  }

  private focusSearchField(): void {
    if (this.searchMacroInput && this.searchMacroInput.nativeElement) {
      this.searchMacroInput.nativeElement.focus()
    }
  }

  private resetSearchFilter(): void {
    this.searchQueryFormControl.setValue('')
  }

  public selectMacro(macro: Macro): void {
    this.macroIdFormControl.setValue(macro.id)
    this.selectedMacro = macro
  }

  public ngOnDestroy(): void {
    this.unsubscribeSubject.next()
    this.unsubscribeSubject.unsubscribe()
  }
}
