import { Component, EventEmitter, Input, Output } from '@angular/core'
import { Icon, IconSize } from '../../enums/icon'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'
import { IconButtonComponent } from '../icon-button/icon-button.component';

@Component({
    selector: 'alba-checkbox',
    templateUrl: './checkbox.component.html',
    styleUrls: ['./checkbox.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            multi: true,
            useExisting: CheckboxComponent,
        },
    ],
    standalone: true,
    imports: [IconButtonComponent],
})
export class CheckboxComponent implements ControlValueAccessor {
  protected readonly IconSize = IconSize

  @Input() public isSelected: boolean = false
  @Output() public isSelectedChange: EventEmitter<boolean> = new EventEmitter()

  @Input() public isDisabled: boolean = false
  @Input() public usePartialIcon: boolean = false

  @Output() private readonly onToggle: EventEmitter<boolean> = new EventEmitter()

  private onChangeCallback: (value: boolean) => void
  private onTouchedCallback: () => void

  private isTouched: boolean = false

  public toggleCheckbox(): void {
    this.markAsTouched()
    this.isSelected = !this.isSelected
    this.isSelectedChange.emit(this.isSelected)
    this.onToggle.emit(this.isSelected)
    this.onChangeCallback(this.isSelected)
  }

  private markAsTouched(): void {
    if (this.isTouched || !this.onTouchedCallback) {
      return
    }
    this.onTouchedCallback()
    this.isTouched = true
  }

  public getIcon(): Icon {
    if (!this.isSelected) {
      return Icon.SQUARE
    }
    return this.usePartialIcon ? Icon.SQUARE_MINUS : Icon.SQUARE_CHECK
  }

  public writeValue(value: boolean): void {
    this.isSelected = value
  }

  public registerOnChange(changeCallback: (value: boolean) => void): void {
    this.onChangeCallback = changeCallback
  }

  public registerOnTouched(touchedCallback: () => void): void {
    this.onTouchedCallback = touchedCallback
  }
}
