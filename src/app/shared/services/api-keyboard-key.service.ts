import { Logger } from 'src/app/core/abstractions/logger.service'
import { KeyboardKeyService } from './keyboard-key.service'
import { Injectable } from '@angular/core'

@Injectable()
export class ApiKeyboardKeyService implements KeyboardKeyService {
  private keyboardEntries: KeyboardLayoutMap = new Map<string, string>()
  constructor(logger: Logger) {
    this.getKeyboardEntries()
      .catch(error => logger.data(error).error('Failed to load keyboard entries. Using empty key mapping table.'))
  }

  private async getKeyboardEntries(): Promise<void> {
    if (window.navigator.keyboard && typeof window.navigator.keyboard.getLayoutMap === 'function') {
      this.keyboardEntries = await window.navigator.keyboard.getLayoutMap()
    }
  }

  public getPhysicalKey(keyCode: string): string {
    return this.keyboardEntries.get(keyCode) || keyCode
  }
}
