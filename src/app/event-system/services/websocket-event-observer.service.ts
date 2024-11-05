import { EventConsumer, EventObserver, TypedEvent, EventSubscription } from '../abstractions/event-observer.service'
import { RobustWebSocket } from './robust-websocket.service'
import { Injectable } from '@angular/core'
import { RobustWebSocketFactory } from '../factories/robust-websocket.factory'
import { Logger } from '../../core/abstractions/logger.service'
import { ConnectionEventType } from '../enums/connection-event-type'

@Injectable()
export class WebSocketEventObserver implements EventObserver {
  private readonly subscriptions: Record<string, Set<EventConsumer>> = {}
  private readonly socket: RobustWebSocket
  private readonly logger: Logger

  constructor(
    private readonly robustWebSocketFactory: RobustWebSocketFactory,
    logger: Logger
  ) {
    this.logger = logger.tag('WebSocketEventObserver')
    this.socket = this.getSocket()
  }

  private getSocket(): RobustWebSocket {
    if (this.socket) {
      return this.socket
    }
    const socket = this.robustWebSocketFactory.createRobustWebSocket()
    socket.onMessage(this.parseAndPublishEvent.bind(this))
    socket.onOpen(this.publishOpenEvent.bind(this))
    socket.onClose(this.publishCloseEvent.bind(this))
    return socket
  }

  private parseAndPublishEvent(message: MessageEvent): void {
    try {
      const event: TypedEvent = this.parseEvent(message.data)
      this.publishEvent(event)
    } catch (error) {
      this.logger.data(error).error('Failed to parse event.')
    }
  }

  private parseEvent(eventText: string): TypedEvent {
    const event: unknown = JSON.parse(eventText)
    if (!this.isValidEvent(event)) {
      throw new Error('Encountered a non-valid event')
    }
    return event
  }

  private isValidEvent(maybeEvent: unknown): maybeEvent is TypedEvent {
    const isObject = typeof maybeEvent === 'object' && maybeEvent !== null
    return isObject && 'type' in maybeEvent && 'timestamp' in maybeEvent
  }

  private publishEvent(event: TypedEvent): void {
    const consumers: EventConsumer[] = this.getConsumersOfSubject(event.type)
    consumers.map(consumer => consumer(event))
  }

  private getConsumersOfSubject(subject: string): EventConsumer[] {
    this.ensureSubject(subject)
    return Array.from(this.subscriptions[subject].values())
  }

  private publishOpenEvent(): void {
    this.publishEvent(this.buildOpenConnectionEvent())
  }

  private buildOpenConnectionEvent(): TypedEvent {
    return { type: ConnectionEventType.OPENED, timestamp: Date.now() }
  }

  private publishCloseEvent(): void {
    const event: TypedEvent = { type: ConnectionEventType.CLOSED, timestamp: Date.now() }
    this.publishEvent(event)
  }

  public subscribe(subject: string, consumer: EventConsumer): EventSubscription {
    this.ensureSubject(subject)
    this.subscriptions[subject].add(consumer)
    if (subject === ConnectionEventType.OPENED && this.socket.isOpen()) {
      consumer(this.buildOpenConnectionEvent())
    }
    return { unsubscribe: () => this.unsubscribe(subject, consumer) }
  }

  private ensureSubject(subject: string): void {
    if (subject in this.subscriptions) {
      return
    }
    this.subscriptions[subject] = new Set()
  }

  private unsubscribe(subject: string, consumer: EventConsumer): void {
    this.ensureSubject(subject)
    this.subscriptions[subject].delete(consumer)
    this.clearSubjectIfEmpty(subject)
  }

  private clearSubjectIfEmpty(subject: string): void {
    this.ensureSubject(subject)
    if (this.subscriptions[subject].size === 0) {
      delete this.subscriptions[subject]
    }
  }

  public emitEvent(event: TypedEvent): void {
    this.socket.send(JSON.stringify(event))
  }
}
