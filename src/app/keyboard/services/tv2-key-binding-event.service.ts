import { KeyBindingEventService } from '../abstractions/key-binding-event.service'
import { KeyBinding } from '../value-objects/key-binding'
import { BehaviorSubject, fromEvent, Observable, Subject, Subscription } from 'rxjs'
import { KeyBindingMatcher } from '../abstractions/key-binding-matcher.service'
import { Injectable } from '@angular/core'
import { KeyEventType } from '../value-objects/key-event-type'
import { KeyAliasService } from '../abstractions/key-alias-service'

@Injectable()
export class Tv2KeyBindingEventService implements KeyBindingEventService {
  private keystrokes: string[] = []
  private readonly keystrokesSubject: Subject<string[]>
  private keyBindings: KeyBinding[] = []
  private elementSubscriptions?: Subscription[]

  constructor(
    private readonly keyBindingMatcher: KeyBindingMatcher,
    private readonly keyAliasService: KeyAliasService
  ) {
    this.keystrokesSubject = new BehaviorSubject(this.keystrokes)
  }

  public subscribeToKeystrokesOn(eventAreaNode: Node): Observable<string[]> {
    this.unsubscribeFromKeystrokes()
    this.elementSubscriptions = [
      fromEvent(window, 'keyup').subscribe(event => this.registerKeyRelease(event as KeyboardEvent, eventAreaNode)),
      fromEvent(window, 'keydown').subscribe(event => this.registerKeyPress(event as KeyboardEvent, eventAreaNode)),
      fromEvent(window, 'blur').subscribe(() => this.clearKeystrokes()),
    ]
    return this.keystrokesSubject.asObservable()
  }

  private registerKeyRelease(event: KeyboardEvent, eventAreaNode: Node): void {
    const keyCode: string = event.code
    if (!this.isTargetingEventAreaNode(event, eventAreaNode) || this.isModifierKey(keyCode)) {
      this.deregisterKeystroke(keyCode)
      return
    }
    event.preventDefault()
    const matchedKeyBindings: KeyBinding[] = this.keyBindings.filter(keyBinding => this.matchKeyBinding(keyBinding, this.keystrokes, KeyEventType.RELEASED))
    this.deregisterKeystroke(keyCode)
    if (matchedKeyBindings.length === 0) {
      return
    }
    matchedKeyBindings.forEach(keyBinding => keyBinding.onMatched())
  }

  private isTargetingEventAreaNode(event: KeyboardEvent, eventAreaNode: Node): boolean {
    return eventAreaNode.contains(event.target as Node | null) || event.target === document.body
  }

  private isModifierKey(key: string): boolean {
    return this.keyAliasService.isModifierKeyOrAliasedModifierKey(key)
  }

  private deregisterKeystroke(keystrokeToUnregister: string): void {
    this.keystrokes = this.keystrokes.filter(keystroke => keystroke !== keystrokeToUnregister)
    this.publishKeystrokes()
  }

  private registerKeyPress(event: KeyboardEvent, eventAreaNode: Node): void {
    if (!this.isTargetingEventAreaNode(event, eventAreaNode)) {
      return
    }
    event.preventDefault()
    if (event.repeat) {
      return
    }
    const keyCode: string = event.code
    this.registerKeystroke(keyCode)
    const matchedKeyBindings: KeyBinding[] = this.keyBindings.filter(keyBinding => this.matchKeyBinding(keyBinding, this.keystrokes, KeyEventType.PRESSED))
    if (matchedKeyBindings.length === 0) {
      return
    }
    matchedKeyBindings.forEach(keyBinding => keyBinding.onMatched())
  }

  private matchKeyBinding(keyBinding: KeyBinding, keystrokes: string[], keyEventType: KeyEventType): boolean {
    const hasMappedKeys: boolean = keyBinding.mappedKeys !== undefined && keyBinding.mappedKeys.length > 0
    return (
      this.keyBindingMatcher.isMatching(keyBinding, keystrokes, keyEventType) ||
      (hasMappedKeys && this.keyBindingMatcher.isMatching(this.getKeyBindingWithMappedKeysIfPresent(keyBinding), keystrokes, keyEventType))
    )
  }

  private getKeyBindingWithMappedKeysIfPresent(keyBinding: KeyBinding): KeyBinding {
    if (!keyBinding.mappedKeys || keyBinding.mappedKeys.length === 0) {
      return keyBinding
    }
    return {
      ...keyBinding,
      keys: keyBinding.mappedKeys,
      mappedKeys: undefined,
    }
  }

  private registerKeystroke(keystroke: string): void {
    if (this.keystrokes.includes(keystroke)) {
      return
    }
    this.keystrokes = [...this.keystrokes, keystroke]
    this.publishKeystrokes()
  }

  private publishKeystrokes(): void {
    this.keystrokesSubject.next(this.keystrokes)
  }

  private clearKeystrokes(): void {
    this.keystrokes = []
    this.publishKeystrokes()
  }

  public defineKeyBindings(keyBindings: KeyBinding[]): void {
    this.keyBindings = keyBindings
  }

  public unsubscribeFromKeystrokes(): void {
    if (!this.elementSubscriptions) {
      return
    }
    this.elementSubscriptions.forEach(subscription => subscription.unsubscribe())
    this.elementSubscriptions = undefined
  }
}
