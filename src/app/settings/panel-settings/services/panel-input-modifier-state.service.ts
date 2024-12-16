import { Injectable } from '@angular/core'
import { PanelInputModifier } from '../models/panel-input-modifier'
import { BehaviorSubject } from 'rxjs'
import { PanelHttpService } from './panel-http.service'
import { PanelInputModifierEventObserver } from './panel-input-modifier-event-observer.service'
import { NotificationService } from '../../../shared/services/notification.service'

@Injectable()
export class PanelInputModifierStateService {
  private panelInputModifiers: PanelInputModifier[] = []
  private readonly panelInputModifiersSubject: BehaviorSubject<PanelInputModifier[]> = new BehaviorSubject(this.panelInputModifiers)

  constructor(
    private readonly panelHttpService: PanelHttpService,
    panelInputModifierEventObserver: PanelInputModifierEventObserver,
    private readonly notificationService: NotificationService
  ) {
    panelHttpService.getPanelInputModifiers().subscribe(panelInputModifiers => {
      this.panelInputModifiers = panelInputModifiers
      this.updateSubject()
    })

    panelInputModifierEventObserver.subscribeToPanelInputModifierCreated(event => this.addPanelInputModifier(event.panelInputModifier))
    panelInputModifierEventObserver.subscribeToPanelInputModifierDeleted(event => this.removePanelInputModifier(event.panelInputModifierId))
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
}
