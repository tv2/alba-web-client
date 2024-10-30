import { TypedEvent } from '../../event-system/abstractions/event-observer.service'
import { NtpEventType } from '../enums/ntp-event-type'

export interface NtpEvent extends TypedEvent {
  type: NtpEventType
  clientTimestamp: number
}
