import { RundownMode } from '../enums/rundown-mode'
import { RundownTiming } from './rundown-timing'
import { TakeMode } from '../enums/take-mode'

export interface BasicRundown {
  readonly id: string
  readonly name: string
  readonly mode: RundownMode
  readonly takeMode: TakeMode
  readonly modifiedAt: number
  readonly timing: RundownTiming
}
