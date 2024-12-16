import { Injectable } from '@angular/core'
import { PanelInputModifier } from '../models/panel-input-modifier'
import { BehaviorSubject } from 'rxjs'
import { PanelHttpService } from './panel-http.service'
import { PanelInputModifierEventObserver } from './panel-input-modifier-event-observer.service'
import { NotificationService } from '../../../shared/services/notification.service'
import { PanelLayoutConfigurationStateService } from './panel-layout-configuration-state.service'

const MODIFIER_DELIMITER: string = ';'

@Injectable()
export class PanelInputModifierStateService {
  private panelInputModifiers: PanelInputModifier[] = []
  private readonly panelInputModifiersSubject: BehaviorSubject<PanelInputModifier[]> = new BehaviorSubject(this.panelInputModifiers)

  private panelInputModifiersNotAbleToBeDeleted: PanelInputModifier[] = []
  private readonly panelInputModifiersNotAbleToBeDeletedSubject: BehaviorSubject<PanelInputModifier[]> = new BehaviorSubject(this.panelInputModifiersNotAbleToBeDeleted)

  constructor(
    private readonly panelHttpService: PanelHttpService,
    panelInputModifierEventObserver: PanelInputModifierEventObserver,
    private readonly notificationService: NotificationService,
    private readonly panelLayoutConfigurationStateService: PanelLayoutConfigurationStateService
  ) {
    panelHttpService.getPanelInputModifiers().subscribe(panelInputModifiers => {
      this.panelInputModifiers = panelInputModifiers
      this.updateSubject()
      this.updatePanelInputModifiersNotAbleToBeDeleted()
    })

    panelInputModifierEventObserver.subscribeToPanelInputModifierCreated(event => this.addPanelInputModifier(event.panelInputModifier))
    panelInputModifierEventObserver.subscribeToPanelInputModifierDeleted(event => this.removePanelInputModifier(event.panelInputModifierId))

    this.panelLayoutConfigurationStateService.subscribeToPanelLayoutConfigurations(() => {
      this.updatePanelInputModifiersNotAbleToBeDeleted()
    })
  }

  private updateSubject(): void {
    this.panelInputModifiersSubject.next(this.panelInputModifiers)
  }

  private addPanelInputModifier(panelInputModifier: PanelInputModifier): void {
    this.panelInputModifiers.push(panelInputModifier)
    this.updateSubject()
  }

  private removePanelInputModifier(panelInputModifierId: string): void {
    const indexToDelete: number = this.panelInputModifiers.findIndex(modifier => modifier.id === panelInputModifierId)
    if (indexToDelete === -1) {
      return
    }
    this.panelInputModifiers.splice(indexToDelete, 1)
    this.updateSubject()
  }

  public subscribeToPanelInputModifiers(callback: (panelInputModifiers: PanelInputModifier[]) => void): void {
    this.panelInputModifiersSubject.asObservable().subscribe(callback)
  }

  public createPanelInputModifier(panelInputModifier: PanelInputModifier): void {
    this.panelHttpService
      .createPanelInputModifier(panelInputModifier)
      .subscribe(() => this.notificationService.createInfoNotification($localize`panel-input-modifier.created.message "${panelInputModifier.name}"`))
  }

  public deletePanelInputModifier(panelInputModifier: PanelInputModifier): void {
    this.panelHttpService
      .deletePanelInputModifier(panelInputModifier)
      .subscribe(() => this.notificationService.createInfoNotification($localize`panel-input-modifier.deleted.message "${panelInputModifier.name}"`))
  }

  public subscribeToPanelInputModifiersNotAbleToBeDeleted(callback: (panelInputModifiers: PanelInputModifier[]) => void): void {
    this.panelInputModifiersNotAbleToBeDeletedSubject.asObservable().subscribe(callback)
  }

  private updatePanelInputModifiersNotAbleToBeDeleted(): void {
    this.panelInputModifiersNotAbleToBeDeleted = this.panelInputModifiers.filter(modifier => this.isModifierBeingUsedByPanelLayoutConfiguration(modifier))
    this.panelInputModifiersNotAbleToBeDeletedSubject.next(this.panelInputModifiersNotAbleToBeDeleted)
  }

  private isModifierBeingUsedByPanelLayoutConfiguration(panelInputModifier: PanelInputModifier): boolean {
    return this.panelLayoutConfigurationStateService.getPanelLayoutConfigurations().some(panelLayoutConfiguration => {
      const keys: string[] = Object.keys(panelLayoutConfiguration.inputConfigurations)
      return keys.some(key => {
        const separatedKey: string[] = key.split(MODIFIER_DELIMITER)
        return separatedKey.includes(panelInputModifier.id)
      })
    })
  }
}
