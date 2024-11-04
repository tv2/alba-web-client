import { EventObserver, EventSubscription } from '../../event-system/abstractions/event-observer.service'
import { Injectable, OnDestroy } from '@angular/core'

enum ConnectionEventType {
  OPENED = 'CONNECTION_OPENED',
  CLOSED = 'CONNECTION_CLOSED',
}

@Injectable()
export class ConnectionStatusObserver implements OnDestroy {
  private readonly closedEventSubscription: EventSubscription
  private hasHadOpenConnection: boolean = false
  private hasBeenClosed: boolean = false
  private isConnected: boolean = false

  constructor(private readonly eventObserver: EventObserver) {
    this.closedEventSubscription = eventObserver.subscribe(ConnectionEventType.CLOSED, () => (this.hasHadOpenConnection = true))
  }

  public subscribeToConnect(onConnected: () => void): EventSubscription {
    if (this.isConnected) {
      onConnected()
    }
    return this.eventObserver.subscribe(ConnectionEventType.OPENED, () => {
      this.isConnected = true
      onConnected()
    })
  }

  public subscribeToReconnect(onReconnected: () => void): EventSubscription {
    if (this.hasHadOpenConnection && this.hasBeenClosed && this.isConnected) {
      onReconnected()
    }
    return this.eventObserver.subscribe(ConnectionEventType.OPENED, () => {
      if (!this.hasHadOpenConnection) {
        this.hasHadOpenConnection = true
        return
      }
      onReconnected()
    })
  }

  public subscribeToClosed(onClosed: () => void): EventSubscription {
    if (this.hasHadOpenConnection && !this.isConnected) {
      onClosed()
    }
    return this.eventObserver.subscribe(ConnectionEventType.CLOSED, () => {
      this.isConnected = false
      this.hasBeenClosed = true
      onClosed()
    })
  }

  public ngOnDestroy(): void {
    this.closedEventSubscription.unsubscribe()
  }
}
