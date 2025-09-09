import { Component, ElementRef, HostBinding, OnDestroy, OnInit } from '@angular/core'
import { Rundown } from '../../../core/models/rundown'
import { RundownStateService } from '../../../core/services/rundown-state.service'
import { ActivatedRoute } from '@angular/router'
import { Logger } from '../../../core/abstractions/logger.service'
import { KeyboardConfigurationService } from '../../abstractions/keyboard-configuration.service'
import { KeyBinding } from '../../../keyboard/value-objects/key-binding'
import { ConnectionStatusObserver } from '../../../core/services/connection-status-observer.service'
import { EventSubscription } from '../../../event-system/abstractions/event-observer.service'
import { Subject, takeUntil } from 'rxjs'
import { NotificationService } from '../../../shared/services/notification.service'
import { RundownMode } from '../../../core/enums/rundown-mode'
import { ConfigurationEventObserver } from '../../../core/services/configuration-event-observer'
import { ShelfConfiguration } from '../../../shared/models/shelf-configuration'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { NgIf } from '@angular/common';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { UnfocusedComponent } from '../unfocused/unfocused.component';
import { RundownHeaderComponent } from '../rundown-header/rundown-header.component';
import { OnAirDetailsPanelComponent } from '../on-air-details-panel/on-air-details-panel.component';
import { TakeModeStatusBarComponent } from '../take-mode-status-bar/take-mode-status-bar.component';
import { NotificationPopupContainerComponent } from '../../../shared/components/notification-popup-container/notification-popup-container.component';
import { RundownComponent } from '../rundown/rundown.component';
import { NotificationPanelComponent } from '../../../shared/components/notification-panel/notification-panel.component';
import { DraggableShelfComponent } from '../../../shared/components/draggable-shelf/draggable-shelf.component';
import { ProducerShelfComponent } from '../../../producer-shelf/components/producer-shelf/producer-shelf.component';

@Component({
    selector: 'alba-rundown-view',
    templateUrl: './rundown-view.component.html',
    styleUrls: ['./rundown-view.component.scss'],
    standalone: true,
    imports: [
        NgIf,
        ButtonComponent,
        UnfocusedComponent,
        RundownHeaderComponent,
        OnAirDetailsPanelComponent,
        TakeModeStatusBarComponent,
        NotificationPopupContainerComponent,
        RundownComponent,
        NotificationPanelComponent,
        DraggableShelfComponent,
        ProducerShelfComponent,
    ],
})
export class RundownViewComponent implements OnInit, OnDestroy {
  public rundown?: Rundown
  public keyBindings: KeyBinding[] = []
  public keystrokes: string[] = []
  public rundownWasRemoved: boolean
  public isLoadingRundown: boolean = true
  public shouldShowPopupNotifications: boolean

  protected readonly RundownMode = RundownMode
  private connectionStatusSubscription: EventSubscription
  private rundownSubscription?: EventSubscription
  private readonly logger: Logger
  private readonly destroySubject: Subject<void> = new Subject()

  public shelfConfiguration?: ShelfConfiguration

  @HostBinding('tabindex')
  public get tabindex(): string {
    return '0'
  }

  constructor(
    private readonly route: ActivatedRoute,
    private readonly rundownStateService: RundownStateService,
    private readonly connectionStatusObserver: ConnectionStatusObserver,
    private readonly keyboardConfigurationService: KeyboardConfigurationService,
    private readonly notificationStateService: NotificationService,
    private readonly configurationService: ConfigurationService,
    private readonly configurationEventObserver: ConfigurationEventObserver,
    logger: Logger,
    private readonly hostElement: ElementRef
  ) {
    this.logger = logger.tag('RundownViewComponent')
  }

  public ngOnInit(): void {
    const rundownId: string | null = this.route.snapshot.paramMap.get('rundownId')
    if (!rundownId) {
      this.logger.error("No rundownId found. Can't fetch Rundown")
      return
    }
    this.connectionStatusSubscription = this.connectionStatusObserver.subscribeToReconnect(() => this.subscribeToRundown(rundownId))
    this.subscribeToRundown(rundownId)

    this.notificationStateService
      .subscribeToNotificationPanelIsOpen()
      .pipe(takeUntil(this.destroySubject))
      .subscribe(isNotificationPanelOpen => (this.shouldShowPopupNotifications = !isNotificationPanelOpen))

    this.subscribeToShelfConfiguration()
  }

  private subscribeToRundown(rundownId: string): void {
    if (this.rundownSubscription) {
      return
    }
    this.rundownStateService
      .subscribeToRundown(rundownId)
      .then(rundownObservable => (this.rundownSubscription = rundownObservable.subscribe(this.setRundown.bind(this))))
      .catch(error => this.logger.data(error).error(`Failed subscribing to rundown with id '${rundownId}'.`))
  }

  private setRundown(rundown: Rundown | undefined): void {
    if (!this.rundown && rundown) {
      this.keyboardConfigurationService.init(rundown.id, this.hostElement.nativeElement)
      this.keyboardConfigurationService.subscribeToKeystrokes(keystrokes => (this.keystrokes = keystrokes))
      this.keyboardConfigurationService.subscribeToKeyBindings(keyBindings => (this.keyBindings = keyBindings))
      this.hostElement.nativeElement.focus()
    }
    this.isLoadingRundown = false
    this.rundownWasRemoved = !!this.rundown && !rundown
    this.rundown = rundown
  }

  private subscribeToShelfConfiguration(): void {
    this.configurationService.getShelfConfiguration().subscribe(shelfConfiguration => (this.shelfConfiguration = shelfConfiguration))
    this.configurationEventObserver.subscribeToShelfUpdated(event => (this.shelfConfiguration = event.shelfConfiguration))
  }

  public ngOnDestroy(): void {
    this.rundownSubscription?.unsubscribe()
    this.connectionStatusSubscription?.unsubscribe()
    this.keyboardConfigurationService.destroy()
  }
}
