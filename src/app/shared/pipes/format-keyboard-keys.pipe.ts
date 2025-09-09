import { Pipe, PipeTransform } from '@angular/core'
import { KeyboardKeyService } from '../services/keyboard-key.service'

@Pipe({
    name: 'formatKeyboardKeys',
    standalone: true,
})
export class FormatKeyboardKeysPipe implements PipeTransform {
  constructor(private readonly keyboardKeyService: KeyboardKeyService) {}
  public transform(keys: string[]): string {
    return keys.map(key => this.formatKey(key)).join(' + ')
  }

  private formatKey(key: string): string {
    if (/Key/g.test(key)) {
      return key.replace(/Key/g, '')
    }

    if (/Digit/g.test(key)) {
      return `${key.replace(/Digit/g, '')} (Digit)`
    }

    if (/Numpad/g.test(key)) {
      return `${key.replace(/Numpad/g, '')} (Numpad)`
    }

    return this.keyboardKeyService.getPhysicalKey(key)
  }
}
