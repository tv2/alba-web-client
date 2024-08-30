import { KeyBindingMatcher } from '../abstractions/key-binding-matcher.service'
import { KeyBinding } from '../value-objects/key-binding'
import { KeyEventType } from '../value-objects/key-event-type'
import { Injectable } from '@angular/core'
import { KeyAliasService } from '../abstractions/key-alias-service'

@Injectable()
export class Tv2KeyBindingMatcher implements KeyBindingMatcher {
  constructor(private readonly keyAliasService: KeyAliasService) {}

  public isMatching(keyBinding: KeyBinding, keystrokes: string[], keyEventType: KeyEventType): boolean {
    return this.doesKeystrokeRelatedPropertiesMatch(keyBinding, keystrokes) && this.doesKeyEventTypeMatch(keyBinding, keyEventType)
  }

  public isMatchingKeystrokes(keyBinding: KeyBinding, keystrokes: string[]): boolean {
    return this.doesKeystrokeRelatedPropertiesMatch(keyBinding, keystrokes)
  }

  private doesKeystrokeRelatedPropertiesMatch(keyBinding: KeyBinding, keystrokes: string[]): boolean {
    return this.doesExclusivityMatch(keyBinding, keystrokes) && this.doesOrderingMatch(keyBinding, keystrokes)
  }

  private doesExclusivityMatch(keyBinding: KeyBinding, keystrokes: string[]): boolean {
    if (!keyBinding.useExclusiveMatching) {
      return this.doesKeystrokesContainAllKeys(keyBinding, keystrokes)
    }
    return this.isKeyBindingAnExclusiveMatch(keyBinding, keystrokes)
  }

  private doesKeystrokesContainAllKeys(keyBinding: KeyBinding, keystrokes: string[]): boolean {
    return keyBinding.keys.every(key => this.keyAliasService.getKeysFromKeyAlias(key).some(keyAlias => keystrokes.includes(keyAlias)))
  }

  private isKeyBindingAnExclusiveMatch(keyBinding: KeyBinding, keystrokes: string[]): boolean {
    return this.doesKeystrokesContainAllKeys(keyBinding, keystrokes) && keyBinding.keys.length === keystrokes.length
  }

  private doesOrderingMatch(keyBinding: KeyBinding, keystrokes: string[]): boolean {
    if (!keyBinding.useOrderedMatching) {
      return true
    }
    return this.doesKeystrokesMatchKeyBindingOrder(keyBinding, keystrokes)
  }

  private doesKeystrokesMatchKeyBindingOrder(keyBinding: KeyBinding, keystrokes: string[]): boolean {
    const exclusiveKeystrokes: string[] = keystrokes.filter(keystroke => keyBinding.keys.includes(keystroke))
    const hasSameLength: boolean = keyBinding.keys.length === exclusiveKeystrokes.length
    return hasSameLength && keyBinding.keys.every((key, index) => this.areKeysMatching(exclusiveKeystrokes[index], key))
  }

  private areKeysMatching(firstKey: string, secondKey: string): boolean {
    const firstKeyAliases: string[] = this.keyAliasService.getKeysFromKeyAlias(firstKey)
    const secondKeyAliases: string[] = this.keyAliasService.getKeysFromKeyAlias(secondKey)
    return [...firstKeyAliases].some(firstKeyAlias => secondKeyAliases.includes(firstKeyAlias))
  }

  private doesKeyEventTypeMatch(keyBinding: KeyBinding, keyEventType: KeyEventType): boolean {
    const isKeyReleased: boolean = keyEventType === KeyEventType.RELEASED
    return keyBinding.shouldMatchOnKeyRelease === isKeyReleased
  }
}
