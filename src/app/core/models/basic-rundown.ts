import { RundownMode } from '../enums/rundown-mode'
import { RundownTiming } from './rundown-timing'
import { RundownTakeMode } from '../enums/rundown-take-mode'

export interface BasicRundown {
  readonly id: string
  readonly name: string
  readonly mode: RundownMode
  readonly takeMode: RundownTakeMode
  readonly modifiedAt: number
  readonly timing: RundownTiming
}
