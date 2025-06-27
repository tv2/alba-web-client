import { Logger } from 'src/app/core/abstractions/logger.service'
import { KeyboardKeyService } from './keyboard-key.service'
import { Injectable } from '@angular/core'
@Injectable()
export class ApiKeyboardKeyService implements KeyboardKeyService {
  private keyboardEntries: KeyboardLayoutMap = new Map<string, string>()
  constructor(logger: Logger) {
    this.getKeyboardEntries()
      .then(() => {})
      .catch(error => {
        logger.error('Failed to load keyboard entries:', error)
      })
  }

  private async getKeyboardEntries(): Promise<void> {
    if (window.navigator.keyboard && typeof window.navigator.keyboard.getLayoutMap === 'function') {
      this.keyboardEntries = await window.navigator.keyboard.getLayoutMap()
    }
  }

  public getActualPhysicalKey(keyCode: string): string {
    return this.keyboardEntries.get(keyCode) || keyCode
  }
}
