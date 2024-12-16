import { Injectable } from '@angular/core'
import { PanelHttpService } from './panel-http.service'
import { PanelLayoutConfigurationEventObserver } from './panel-layout-configuration-event-observer.service'
import { PanelLayoutConfiguration } from '../models/panel-layout-configuration'
import { BehaviorSubject } from 'rxjs'
import { NotificationService } from '../../../shared/services/notification.service'

@Injectable()
export class PanelLayoutConfigurationStateService {
  private panelLayoutConfigurations: PanelLayoutConfiguration[] = []
  private readonly panelLayoutConfigurationsSubject: BehaviorSubject<PanelLayoutConfiguration[]> = new BehaviorSubject(this.panelLayoutConfigurations)

  constructor(
    private readonly panelHttpService: PanelHttpService,
    panelLayoutConfigurationEventObserver: PanelLayoutConfigurationEventObserver,
    private readonly notificationService: NotificationService
  ) {
    panelHttpService.getPanelLayoutConfigurations().subscribe(panelLayoutConfigurations => {
      this.panelLayoutConfigurations = panelLayoutConfigurations
      this.updateSubject()
    })

    panelLayoutConfigurationEventObserver.subscribeToPanelLayoutConfigurationCreated(event => this.addPanelLayoutConfiguration(event.panelLayoutConfiguration))
    panelLayoutConfigurationEventObserver.subscribeToPanelLayoutConfigurationUpdated(event => this.updatePanelLayoutConfiguration(event.panelLayoutConfiguration))
    panelLayoutConfigurationEventObserver.subscribeToPanelLayoutConfigurationDeleted(event => this.removePanelLayoutConfiguration(event.panelLayoutConfigurationId))
  }

  private addPanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): void {
    this.panelLayoutConfigurations.push(panelLayoutConfiguration)
    this.updateSubject()
  }

  private updateSubject(): void {
    this.panelLayoutConfigurationsSubject.next(this.panelLayoutConfigurations)
  }

  private updatePanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): void {
    const indexToUpdate: number = this.panelLayoutConfigurations.findIndex(configuration => configuration.id === panelLayoutConfiguration.id)
    if (indexToUpdate === -1) {
      return
    }
    this.panelLayoutConfigurations[indexToUpdate] = panelLayoutConfiguration
    this.updateSubject()
  }

  private removePanelLayoutConfiguration(panelLayoutConfigurationId: string): void {
    const indexToDelete: number = this.panelLayoutConfigurations.findIndex(configuration => configuration.id === panelLayoutConfigurationId)
    if (indexToDelete === -1) {
      return
    }
    this.panelLayoutConfigurations.splice(indexToDelete, 1)
    this.updateSubject()
  }

  public subscribeToPanelLayoutConfigurations(callback: (panelLayoutConfigurations: PanelLayoutConfiguration[]) => void): void {
    this.panelLayoutConfigurationsSubject.asObservable().subscribe(callback)
  }

  public getPanelLayoutConfigurations(): PanelLayoutConfiguration[] {
    return this.panelLayoutConfigurations
  }

  public createPanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): void {
    this.panelHttpService
      .createPanelLayoutConfiguration(panelLayoutConfiguration)
      .subscribe(() => this.notificationService.createInfoNotification($localize`panel-layout-configuration.created.message "${panelLayoutConfiguration.name}"`))
  }
}
