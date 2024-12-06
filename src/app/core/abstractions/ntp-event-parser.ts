import { NtpEvent } from '../models/ntp-event'

export abstract class NtpEventParser {
  public abstract parseNtpEvent(event: unknown): NtpEvent
}
