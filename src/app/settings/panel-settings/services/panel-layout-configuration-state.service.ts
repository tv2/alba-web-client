import { Injectable } from '@angular/core'
import { PanelHttpService } from './panel-http.service'
import { PanelLayoutConfigurationEventObserver } from './panel-layout-configuration-event-observer.service'
import { PanelLayoutConfiguration } from '../models/panel-layout-configuration'
import { BehaviorSubject } from 'rxjs'
import { NotificationService } from '../../../shared/services/notification.service'
import { PanelConfigurationStateService } from './panel-configuration-state.service'

@Injectable()
export class PanelLayoutConfigurationStateService {
  private panelLayoutConfigurations: PanelLayoutConfiguration[] = []
  private readonly panelLayoutConfigurationsSubject: BehaviorSubject<PanelLayoutConfiguration[]> = new BehaviorSubject(this.panelLayoutConfigurations)

  private nonDeletablePanelLayoutConfigurations: PanelLayoutConfiguration[] = []
  private readonly nonDeletablePanelLayoutConfigurationsSubject: BehaviorSubject<PanelLayoutConfiguration[]> = new BehaviorSubject(this.nonDeletablePanelLayoutConfigurations)

  constructor(
    private readonly panelHttpService: PanelHttpService,
    panelLayoutConfigurationEventObserver: PanelLayoutConfigurationEventObserver,
    private readonly notificationService: NotificationService,
    private readonly panelConfigurationStateService: PanelConfigurationStateService
  ) {
    panelHttpService.getPanelLayoutConfigurations().subscribe(panelLayoutConfigurations => {
      this.panelLayoutConfigurations = panelLayoutConfigurations
      this.updateSubject()
      this.updateNonDeletablePanelLayoutConfigurations()
    })

    panelLayoutConfigurationEventObserver.subscribeToPanelLayoutConfigurationCreated(event => this.addPanelLayoutConfiguration(event.panelLayoutConfiguration))
    panelLayoutConfigurationEventObserver.subscribeToPanelLayoutConfigurationUpdated(event => this.updateInternalPanelLayoutConfiguration(event.panelLayoutConfiguration))
    panelLayoutConfigurationEventObserver.subscribeToPanelLayoutConfigurationDeleted(event => this.removePanelLayoutConfiguration(event.panelLayoutConfigurationId))

    this.panelConfigurationStateService.subscribeToPanelConfigurations(() => {
      this.updateNonDeletablePanelLayoutConfigurations()
    })
  }

  private addPanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): void {
    this.panelLayoutConfigurations.push(panelLayoutConfiguration)
    this.updateSubject()
  }

  private updateSubject(): void {
    this.panelLayoutConfigurationsSubject.next(this.panelLayoutConfigurations)
  }

  private updateInternalPanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): void {
    const indexToUpdate: number = this.panelLayoutConfigurations.findIndex(configuration => configuration.id === panelLayoutConfiguration.id)
    if (indexToUpdate === -1) {
      return
    }
    this.panelLayoutConfigurations[indexToUpdate] = panelLayoutConfiguration
    this.updateSubject()
    this.updateNonDeletablePanelLayoutConfigurations()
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

  public updatePanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): void {
    this.panelHttpService
      .updatePanelLayoutConfiguration(panelLayoutConfiguration)
      .subscribe(() => this.notificationService.createInfoNotification($localize`panel-layout-configuration.update.message "${panelLayoutConfiguration.name}"`))
  }

  public deletePanelLayoutConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): void {
    this.panelHttpService
      .deletePanelLayoutConfiguration(panelLayoutConfiguration)
      .subscribe(() => this.notificationService.createInfoNotification($localize`panel-layout-configuration.deleted.message "${panelLayoutConfiguration.name}"`))
  }

  public subscribeToNonDeletablePanelLayoutConfigurations(callback: (panelLayoutConfigurationsNotAbleToBeDeleted: PanelLayoutConfiguration[]) => void): void {
    this.nonDeletablePanelLayoutConfigurationsSubject.asObservable().subscribe(callback)
  }

  private updateNonDeletablePanelLayoutConfigurations(): void {
    this.nonDeletablePanelLayoutConfigurations = this.panelLayoutConfigurations.filter(layout => this.isPanelLayoutConfigurationBeingUsedByPanelConfiguration(layout))
    this.nonDeletablePanelLayoutConfigurationsSubject.next(this.nonDeletablePanelLayoutConfigurations)
  }

  private isPanelLayoutConfigurationBeingUsedByPanelConfiguration(panelLayoutConfiguration: PanelLayoutConfiguration): boolean {
    return this.panelConfigurationStateService.getPanelConfigurations().some(panelConfiguration => {
      return panelConfiguration.panelLayoutConfigurationId === panelLayoutConfiguration.id
    })
  }
}
