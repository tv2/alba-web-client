import { Tv2KeyBindingMatcher } from './tv2-key-binding-matcher.service'
import { KeyBinding, Keys } from '../value-objects/key-binding'
import { KeyEventType } from '../value-objects/key-event-type'
import { Tv2KeyAliasService } from './tv2-key-alias.service'

describe(Tv2KeyBindingMatcher.name, () => {
  describe(Tv2KeyBindingMatcher.prototype.isMatching.name, () => {
    describe('when the key binding should be matched exclusively', () => {
      it('returns false when a subset of keystrokes are given on key press', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = ['KeyA']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useExclusiveMatching: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })

      it('returns false when a superset of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = [...keys, 'KeyC']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useExclusiveMatching: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })

      it('returns true when a functional equivalent set of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = [...keys]
        const keyBinding: KeyBinding = createKeyBinding({ keys, useExclusiveMatching: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeTrue()
      })
    })

    describe('when the key binding should be matched non-exclusively', () => {
      it('returns false when a subset of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = ['KeyA']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useExclusiveMatching: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })

      it('returns true when a superset of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = [...keys, 'KeyC']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useExclusiveMatching: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeTrue()
      })

      it('returns true when a functional equivalent set of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = [...keys]
        const keyBinding: KeyBinding = createKeyBinding({ keys, useExclusiveMatching: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeTrue()
      })
    })

    describe('when the key binding should be matched on key press', () => {
      it('returns false when given a non-matching sequence of keystrokes on key release', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = ['KeyC', 'KeyD']
        const keyBinding: KeyBinding = createKeyBinding({ keys, shouldMatchOnKeyRelease: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.RELEASED)

        expect(result).toBeFalse()
      })

      it('returns false when given a non-matching sequence of keystrokes on key press', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = ['KeyC', 'KeyD']
        const keyBinding: KeyBinding = createKeyBinding({ keys, shouldMatchOnKeyRelease: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })

      it('returns false when given a matching sequence of keystrokes on key release', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = [...keys]
        const keyBinding: KeyBinding = createKeyBinding({ keys, shouldMatchOnKeyRelease: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.RELEASED)

        expect(result).toBeFalse()
      })

      it('returns true when given a matching sequence of keystrokes on key press', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = [...keys]
        const keyBinding: KeyBinding = createKeyBinding({ keys, shouldMatchOnKeyRelease: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeTrue()
      })
    })

    describe('when the key binding should be matched on key release', () => {
      it('returns false when given a non-matching sequence of keystrokes on key release', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = ['KeyC', 'KeyD']
        const keyBinding: KeyBinding = createKeyBinding({ keys, shouldMatchOnKeyRelease: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.RELEASED)

        expect(result).toBeFalse()
      })

      it('returns false when given a non-matching sequence of keystrokes on key press', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = ['KeyC', 'KeyD']
        const keyBinding: KeyBinding = createKeyBinding({ keys, shouldMatchOnKeyRelease: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })

      it('returns true when given a matching sequence of keystrokes on key release', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = [...keys]
        const keyBinding: KeyBinding = createKeyBinding({ keys, shouldMatchOnKeyRelease: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.RELEASED)

        expect(result).toBeTrue()
      })

      it('returns false when given a matching sequence of keystrokes on key press', () => {
        const keys: Keys = ['KeyA', 'KeyB']
        const keystrokes: string[] = [...keys]
        const keyBinding: KeyBinding = createKeyBinding({ keys, shouldMatchOnKeyRelease: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })
    })

    describe('when the keystroke order matters', () => {
      it('returns false when a unordered subset of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyC']
        const keystrokes: string[] = ['KeyC', 'KeyA']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })

      it('returns false when a unordered superset of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyC']
        const keystrokes: string[] = ['KeyC', 'KeyA', 'KeyB', 'KeyD']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })

      it('returns false when a unordered functional equivalent set of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyC']
        const keystrokes: string[] = ['KeyC', 'KeyA', 'KeyB']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })

      it('returns false when a ordered subset of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyC']
        const keystrokes: string[] = ['KeyA', 'KeyB']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })

      it('returns true when a ordered superset of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyD']
        const keystrokes: string[] = ['KeyA', 'KeyB', 'KeyC', 'KeyD', 'KeyE']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeTrue()
      })

      it('returns true when a ordered functional equivalent set of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyD']
        const keystrokes: string[] = ['KeyA', 'KeyB', 'KeyD']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: true })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeTrue()
      })
    })

    describe('when the keystroke order does not matter', () => {
      it('returns false when a unordered subset of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyC']
        const keystrokes: string[] = ['KeyC', 'KeyA']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })

      it('returns true when a unordered superset of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyC']
        const keystrokes: string[] = ['KeyC', 'KeyA', 'KeyB', 'KeyD']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeTrue()
      })

      it('returns true when a unordered functional equivalent set of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyC']
        const keystrokes: string[] = ['KeyC', 'KeyA', 'KeyB']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeTrue()
      })

      it('returns false when a ordered subset of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyC']
        const keystrokes: string[] = ['KeyA', 'KeyB']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeFalse()
      })

      it('returns true when a ordered superset of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyD']
        const keystrokes: string[] = ['KeyA', 'KeyB', 'KeyC', 'KeyD', 'KeyE']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeTrue()
      })

      it('returns true when a ordered functional equivalent set of keystrokes are given', () => {
        const keys: Keys = ['KeyA', 'KeyB', 'KeyD']
        const keystrokes: string[] = ['KeyA', 'KeyB', 'KeyD']
        const keyBinding: KeyBinding = createKeyBinding({ keys, useOrderedMatching: false })
        const testee: Tv2KeyBindingMatcher = createTestee()

        const result: boolean = testee.isMatching(keyBinding, keystrokes, KeyEventType.PRESSED)

        expect(result).toBeTrue()
      })
    })
  })
})

function createTestee(): Tv2KeyBindingMatcher {
  return new Tv2KeyBindingMatcher(new Tv2KeyAliasService())
}

function createKeyBinding(keyBinding: Partial<KeyBinding>): KeyBinding {
  return {
    keys: ['KeyA'],
    label: '',
    onMatched(): void {},
    shouldMatchOnKeyRelease: false,
    shouldPreventDefaultBehaviourForPartialMatches: false,
    shouldPreventDefaultBehaviourOnKeyPress: false,
    useExclusiveMatching: false,
    useOrderedMatching: false,
    ...keyBinding,
  }
}
