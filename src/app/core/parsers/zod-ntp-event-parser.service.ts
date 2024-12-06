import * as zod from 'zod'
import { Injectable } from '@angular/core'
import { NtpEventParser } from '../abstractions/ntp-event-parser'
import { NtpEvent } from '../models/ntp-event'
import { NtpEventType } from '../enums/ntp-event-type'

@Injectable()
export class ZodNtpEventParser implements NtpEventParser {
  public parseNtpEvent(event: unknown): NtpEvent {
    return zod
      .object({
        type: zod.nativeEnum(NtpEventType),
        timestamp: zod.number(),
        clientTimestamp: zod.number(),
      })
      .parse(event)
  }
}
