import { Injectable } from '@angular/core'
import { PanelConfigurationHttpService } from './panel-configuration-http.service'
import { PanelConfigurationEventObserver } from './panel-configuration-event-observer.service'
import { PanelConfiguration } from '../models/panel-configuration'
import { BehaviorSubject, Observable } from 'rxjs'

@Injectable()
export class PanelConfigurationStateService {
  private panelConfigurations: PanelConfiguration[] = []
  private readonly panelConfigurationSubject: BehaviorSubject<PanelConfiguration[]> = new BehaviorSubject(this.panelConfigurations)

  constructor(panelConfigurationHttpService: PanelConfigurationHttpService, panelConfigurationEventObserver: PanelConfigurationEventObserver) {
    panelConfigurationHttpService.getPanelConfigurations().subscribe(panelConfigurations => {
      this.panelConfigurations = panelConfigurations
      this.updateSubject()
    })

    panelConfigurationEventObserver.subscribeToPanelConfigurationCreated(event => this.addPanelConfiguration(event.panelConfiguration))
    panelConfigurationEventObserver.subscribeToPanelConfigurationUpdated(event => this.updatePanelConfiguration(event.panelConfiguration))
    panelConfigurationEventObserver.subscribeToPanelConfigurationDeleted(event => this.removePanelConfiguration(event.panelConfigurationId))
  }

  private addPanelConfiguration(panelConfiguration: PanelConfiguration): void {
    this.panelConfigurations.push(panelConfiguration)
    this.updateSubject()
  }

  private updateSubject(): void {
    this.panelConfigurationSubject.next(this.panelConfigurations)
  }

  private updatePanelConfiguration(panelConfiguration: PanelConfiguration): void {
    const indexToReplace: number = this.panelConfigurations.findIndex(configuration => configuration.id === panelConfiguration.id)
    if (indexToReplace === -1) {
      return
    }
    this.panelConfigurations[indexToReplace] = panelConfiguration
    this.updateSubject()
  }

  private removePanelConfiguration(panelConfigurationId: string): void {
    const indexToDelete: number = this.panelConfigurations.findIndex(configuration => configuration.id === panelConfigurationId)
    this.panelConfigurations.splice(indexToDelete, 1)
    this.updateSubject()
  }

  public subscribeToPanelConfigurations(): Observable<PanelConfiguration[]> {
    return this.panelConfigurationSubject.asObservable()
  }
}
