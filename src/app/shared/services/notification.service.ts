import { Injectable } from '@angular/core'
import { BehaviorSubject, Observable, Subject } from 'rxjs'
import { Notification } from '../models/notification'
import { StatusCode } from '../enums/status-code'
import { StatusMessage } from '../models/status-message'
import { StatusMessageEventObserver } from '../../core/services/status-message-event-observer'
import { v4 as generateUuid } from 'uuid'

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly newNotificationSubject: Subject<Notification> = new Subject()

  private isNotificationPanelOpen: boolean = false
  private readonly notificationPanelIsOpenSubject: BehaviorSubject<boolean> = new BehaviorSubject(this.isNotificationPanelOpen)

  constructor(statusMessageEventObserver: StatusMessageEventObserver) {
    statusMessageEventObserver.subscribeToStatusMessageEvents(statusMessageEvent => this.createNotificationFromStatusMessage(statusMessageEvent.statusMessage))
  }

  public createNotificationFromStatusMessage(statusMessage: StatusMessage): void {
    const message: string = `${statusMessage.message}${statusMessage.statusCode === StatusCode.GOOD ? ` Okay` : ''}`
    const notification: Notification = {
      id: statusMessage.id,
      title: statusMessage.title,
      message: message,
      statusCode: statusMessage.statusCode,
      isPersistent: statusMessage.statusCode !== StatusCode.GOOD,
    }
    this.newNotificationSubject.next(notification)
  }

  public createInfoNotification(title: string, message?: string, id?: string): void {
    const notification: Notification = this.createNotification(title, StatusCode.GOOD, message, id)
    this.newNotificationSubject.next(notification)
  }

  private createNotification(title: string, statusCode: StatusCode, message?: string, id?: string): Notification {
    return {
      id: id ?? generateUuid(),
      title,
      message,
      statusCode,
      isPersistent: false,
    }
  }

  public createErrorNotification(title: string, message?: string, id?: string): void {
    const notification: Notification = this.createNotification(title, StatusCode.BAD, message, id)
    this.newNotificationSubject.next(notification)
  }

  public createWarningNotification(title: string, message?: string, id?: string): void {
    const notification: Notification = this.createNotification(title, StatusCode.WARNING, message, id)
    this.newNotificationSubject.next(notification)
  }

  public subscribeToNewNotifications(): Observable<Notification> {
    return this.newNotificationSubject.asObservable()
  }

  public toggleNotificationPanel(): void {
    this.isNotificationPanelOpen = !this.isNotificationPanelOpen
    this.notificationPanelIsOpenSubject.next(this.isNotificationPanelOpen)
  }

  public subscribeToNotificationPanelIsOpen(): Observable<boolean> {
    return this.notificationPanelIsOpenSubject.asObservable()
  }
}
