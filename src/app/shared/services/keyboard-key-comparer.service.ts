import { Injectable } from '@angular/core'

enum KeyboardKeyGroupRank {
  DIGIT = 1000,
  NUMPAD_DIGIT = 2000,
  NUMPAD_SYMBOL = 9000,
  KEY = 3000,
  FUNCTION = 4000,
  CONTROL = 5000,
  SHIFT = 6000,
  META = 7000,
  ALT = 8000,
  OTHER = 10000,
}

type GetRankFunction = (key: string) => number | undefined

@Injectable()
export class KeyboardKeyComparer {
  private readonly keyboardRankFunctions: GetRankFunction[] = [
    function getDigitKeyRank(key: string): number | undefined {
      if (!/^digit/i.test(key)) {
        return
      }

      const number = Number(key.replace(/^digit/i, ''))
      return KeyboardKeyGroupRank.DIGIT + number
    },

    function getNumpadDigitRank(key: string): number | undefined {
      if (!/^numpad/i.test(key)) {
        return
      }

      const suffix: string = key.replace(/^numpad/i, '')

      if (!/\d/.test(suffix)) {
        return KeyboardKeyGroupRank.NUMPAD_SYMBOL + key.charCodeAt(0)
      }
      return KeyboardKeyGroupRank.NUMPAD_DIGIT + Number(suffix)
    },

    function getKeyRank(key: string): number | undefined {
      if (!/^key/i.test(key)) {
        return
      }
      const suffix = key.replace(/^key/i, '')
      const code = suffix.charCodeAt(0)
      return KeyboardKeyGroupRank.KEY + code
    },

    function getFunctionKeyRank(key: string): number | undefined {
      if (!/^f/i.test(key)) {
        return
      }
      const suffix: string = key.replace(/^f/i, '')
      const number = Number(suffix)
      return KeyboardKeyGroupRank.FUNCTION + number
    },

    function getControlKeyRank(key: string): number | undefined {
      if (!/^control/i.test(key)) {
        return
      }
      const code = key.charCodeAt(0)
      return KeyboardKeyGroupRank.CONTROL + code
    },

    function getShiftKeyRank(key: string): number | undefined {
      if (!/^shift/i.test(key)) {
        return
      }
      const code = key.charCodeAt(0)
      return KeyboardKeyGroupRank.SHIFT + code
    },

    function getMetaKeyRank(key: string): number | undefined {
      if (!/^meta/i.test(key)) {
        return
      }
      const code = key.charCodeAt(0)
      return KeyboardKeyGroupRank.META + code
    },

    function getAltKeyRank(key: string): number | undefined {
      if (!/^alt/i.test(key)) {
        return
      }
      const code = key.charCodeAt(0)
      return KeyboardKeyGroupRank.ALT + code
    },
  ]

  public compareKeys(aKeys: string[], bKeys: string[]): number {
    const len = Math.min(aKeys.length, bKeys.length)
    for (let i = 0; i < len; i++) {
      const diff = this.getKeyRank(aKeys[i]) - this.getKeyRank(bKeys[i])
      if (diff !== 0) {
        return diff
      }
    }
    return aKeys.length - bKeys.length
  }

  private getKeyRank(key: string): number {
    for (const rankFunction of this.keyboardRankFunctions) {
      const rank = rankFunction(key)
      if (!!rank) {
        return rank
      }
    }
    return this.getOtherKeyRank(key)
  }

  private getOtherKeyRank(key: string): number {
    return KeyboardKeyGroupRank.OTHER + key.charCodeAt(0)
  }
}
