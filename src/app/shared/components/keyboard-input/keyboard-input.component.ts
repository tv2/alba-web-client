import { Component, Input } from '@angular/core'
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms'
import { Keys } from '../../../keyboard/value-objects/key-binding'
import { KeyAlias } from '../../../keyboard/value-objects/key-alias'
import { Icon, IconSize } from '../../enums/icon'
import { RowComponent } from '../row/row.component';
import { NgIf } from '@angular/common';
import { RequiredMarkComponent } from '../required-mark/required-mark.component';
import { IconButtonComponent } from '../icon-button/icon-button.component';
import { ErrorMessageComponent } from '../error-message/error-message.component';
import { FormatKeyboardKeysPipe } from '../../pipes/format-keyboard-keys.pipe';

const SHORTCUT_KEYS_MAPPINGS: Record<string, string> = {
  Enter: KeyAlias.ANY_ENTER,
  NumpadEnter: KeyAlias.ANY_ENTER,
  ShiftLeft: KeyAlias.SHIFT,
  ShiftRight: KeyAlias.SHIFT,
  ControlLeft: KeyAlias.CONTROL,
  ControlRight: KeyAlias.CONTROL,
}

@Component({
    selector: 'alba-keyboard-input',
    templateUrl: './keyboard-input.component.html',
    styleUrls: ['./keyboard-input.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            multi: true,
            useExisting: KeyboardInputComponent,
        },
    ],
    standalone: true,
    imports: [
        RowComponent,
        NgIf,
        RequiredMarkComponent,
        IconButtonComponent,
        ErrorMessageComponent,
        FormatKeyboardKeysPipe,
    ],
})
export class KeyboardInputComponent implements ControlValueAccessor {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  @Input() public label: string
  @Input() public placeholder?: string

  @Input() public helpText: string
  @Input() public errorMessage?: string
  @Input() public isRequired?: boolean

  private isFirstKeyAfterFocus: boolean

  private onChangeCallback: (value?: Keys) => void
  private onTouchedCallback: () => void

  public value?: Keys

  private isTouched: boolean = false

  public registerKey(event: KeyboardEvent): void {
    event.preventDefault()
    this.markAsTouched()
    const keyCode: string = SHORTCUT_KEYS_MAPPINGS[event.code] ?? event.code

    const isKeyAlreadyRegistered: boolean = !!this.value && !this.isFirstKeyAfterFocus && this.value.some(key => key === keyCode)
    if (isKeyAlreadyRegistered) {
      return
    }

    this.value = this.isFirstKeyAfterFocus ? [keyCode] : [...(this.value ?? []), keyCode]
    this.isFirstKeyAfterFocus = false

    this.onChangeCallback?.(this.value)
  }

  protected markAsTouched(): void {
    if (this.isTouched || !this.onTouchedCallback) {
      return
    }
    this.onTouchedCallback()
    this.isTouched = true
  }

  public markFirstKey(): void {
    this.isFirstKeyAfterFocus = true
  }

  public clearValue(): void {
    this.value = undefined
    this.onChangeCallback?.(undefined)
  }

  public writeValue(value: Keys): void {
    this.value = value
  }

  public registerOnChange(changeCallback: (value?: Keys) => void): void {
    this.onChangeCallback = changeCallback
  }

  public registerOnTouched(touchedCallback: () => void): void {
    this.onTouchedCallback = touchedCallback
  }
}
