import { Injectable } from '@angular/core'
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms'

const IS_ONLY_DIGITS_REGEX: RegExp = /^\d+$/
const UUID_REGEX: RegExp = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i

@Injectable()
export class PanelInputIdValidatorFactory {
  /**
   * This validator validates whether the id of a PanelInput is valid.
   * The id can be valid in two forms:
   * - The id can consist of a number e.g. "21".
   * - The id can consist of UUIDs followed by a number all separated by ';' e.g. "e90f88f8-ddef-4ef9-a975-1bb0bcef3909;af5fedad-c743-41e7-8da6-353d521a38ba;21".
   * The id is not allowed to start with a semicolon.
   */
  public static createAngularFormsValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const id: unknown = control.value

      return this.isPanelInputIdValid(id) ? null : this.createInvalidIdError(id)
    }
  }

  private static isPanelInputIdValid(id: unknown): id is string {
    if (typeof id !== 'string') {
      return false
    }

    const idSegments: string[] = id.split(';')
    return idSegments.every((idSegment: string, index: number) => this.isPanelInputIdSegmentValid(idSegment, index, idSegments.length))
  }

  private static isPanelInputIdSegmentValid(idSegment: string, index: number, idSegmentsCount: number): boolean {
    const isLastIdSegment: boolean = index === idSegmentsCount - 1
    if (isLastIdSegment) {
      return IS_ONLY_DIGITS_REGEX.test(idSegment)
    }
    return UUID_REGEX.test(idSegment)
  }

  private static createInvalidIdError(id: unknown): ValidationErrors {
    return { invalidId: { value: id } }
  }
}
