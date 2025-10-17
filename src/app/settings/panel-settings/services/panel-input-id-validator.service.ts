import { Injectable } from '@angular/core'
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms'

const IS_ONLY_DIGITS_REGEX: RegExp = /^\d+$/
const IS_FIRST_CHAR_SEMICOLON: RegExp = /^;/
const UUID_REGEX: RegExp = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i

@Injectable()
export class PanelInputIdValidator {
  /**
   * This validator validates whether the id of a PanelInput is valid.
   * The id can be valid in two forms:
   * - The id can consist of a number e.g. "21".
   * - The id can consist of UUIDs followed by a number all separated by ';' e.g. "e90f88f8-ddef-4ef9-a975-1bb0bcef3909;af5fedad-c743-41e7-8da6-353d521a38ba;21".
   * The id is not allowed to start with a semicolon.
   */
  public static isPanelInputIdValid(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value
      if (typeof value !== 'string') {
        throw new Error(`Invalid type - value must be a string - ${value}`)
      }

      const id: string = value
      if (IS_ONLY_DIGITS_REGEX.test(id)) {
        return null
      }

      if (IS_FIRST_CHAR_SEMICOLON.test(id)) {
        return {
          invalidId: { value },
        }
      }

      const idSegments: string[] = id.split(';')
      const isValidPanelInputId: boolean = idSegments.every((idSegment: string, index: number) => {
        if (index === idSegments.length - 1) {
          return IS_ONLY_DIGITS_REGEX.test(idSegment)
        }

        return UUID_REGEX.test(idSegment)
      })

      return isValidPanelInputId
        ? null
        : {
            invalidId: { value },
          }
    }
  }
}
