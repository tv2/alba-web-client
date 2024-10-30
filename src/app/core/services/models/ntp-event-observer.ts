import { EventConsumer, EventObserver, EventSubscription, TypedEvent } from '../../../event-system/abstractions/event-observer.service'
import { Logger } from '../../abstractions/logger.service'
import { NtpEventParser } from '../../abstractions/ntp-event-parser'
import { NtpEvent } from '../../models/ntp-event'
import { NtpEventType } from '../../enums/ntp-event-type'
import { Injectable } from '@angular/core'

@Injectable()
export class NtpEventObserver {
  private readonly logger: Logger

  constructor(
    private readonly eventObserver: EventObserver,
    private readonly ntpEventParser: NtpEventParser,
    logger: Logger
  ) {
    this.logger = logger.tag('NtpEventObserver')
  }

  public subscribeToNtpEvents(onNtpResponse: (event: NtpEvent) => void): EventSubscription {
    return this.eventObserver.subscribe(NtpEventType.NTP, this.createEventValidatingConsumer(onNtpResponse, this.ntpEventParser.parseNtpEvent.bind(this.ntpEventParser)))
  }

  private createEventValidatingConsumer<T>(consumer: (event: T) => void, parser: (maybeEvent: unknown) => T): EventConsumer {
    return (event: TypedEvent) => {
      try {
        const activationEvent: T = parser(event)
        consumer(activationEvent)
      } catch (error) {
        this.logger.data({ error, event }).error('Failed to parse Rundown event.')
      }
    }
  }

  public emitNtpEvent(timestamp: number): void {
    this.eventObserver.emitEvent({ type: NtpEventType.NTP, timestamp })
  }
}
