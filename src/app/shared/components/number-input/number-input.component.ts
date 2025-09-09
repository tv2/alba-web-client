import { Component, EventEmitter, Input, Output } from '@angular/core'
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule, FormsModule } from '@angular/forms'
import { Icon, IconSize } from '../../enums/icon'
import { NgIf } from '@angular/common';
import { RequiredMarkComponent } from '../required-mark/required-mark.component';
import { IconButtonComponent } from '../icon-button/icon-button.component';
import { ErrorMessageComponent } from '../error-message/error-message.component';

@Component({
    selector: 'alba-number-input',
    templateUrl: './number-input.component.html',
    styleUrls: ['number-input.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            multi: true,
            useExisting: NumberInputComponent,
        },
    ],
    standalone: true,
    imports: [
        NgIf,
        RequiredMarkComponent,
        IconButtonComponent,
        ReactiveFormsModule,
        FormsModule,
        ErrorMessageComponent,
    ],
})
export class NumberInputComponent implements ControlValueAccessor {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  @Input() public label: string
  @Input() public placeholder?: string

  @Input() public helpText: string
  @Input() public isRequired?: boolean
  @Input() public errorMessage?: string

  @Input() public value: number
  @Output() public valueChange: EventEmitter<number> = new EventEmitter()

  public isDisabled: boolean
  private isTouched: boolean = false

  private onChangeCallback: (value: number) => void
  private onTouchedCallback: () => void

  public onChange(): void {
    this.markAsTouched()
    this.valueChange.emit(this.value)
    this.onChangeCallback?.(this.value)
  }

  protected markAsTouched(): void {
    if (this.isTouched) {
      return
    }
    this.onTouchedCallback?.()
    this.isTouched = true
  }

  public writeValue(value: number): void {
    this.value = value
  }

  public registerOnChange(onChange: (value: number) => void): void {
    this.onChangeCallback = onChange
  }

  public registerOnTouched(onTouched: () => void): void {
    this.onTouchedCallback = onTouched
  }

  public setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled
  }
}
