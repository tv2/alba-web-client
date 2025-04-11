import { Component, OnDestroy, OnInit } from '@angular/core'
import { ConfigurationService } from '../../../../shared/services/configuration.service'
import { ShelfConfiguration } from '../../../../shared/models/shelf-configuration'
import { ConfigurationEventObserver } from '../../../../core/services/configuration-event-observer'
import { ShelfConfigurationUpdatedEvent } from '../../../../core/models/configuration-event'
import { EventSubscription } from '../../../../event-system/abstractions/event-observer.service'

@Component({
  selector: 'sofie-settings-page',
  templateUrl: './shelf-settings-page.component.html',
})
export class ShelfSettingsPageComponent implements OnInit, OnDestroy {
  public shelfConfiguration: ShelfConfiguration

  private shelfConfigurationEventSubscription: EventSubscription

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly configurationEventObserver: ConfigurationEventObserver
  ) {}

  public ngOnInit(): void {
    this.configurationService.getShelfConfiguration().subscribe(shelfConfiguration => this.updateShelfConfiguration(shelfConfiguration))
    this.shelfConfigurationEventSubscription = this.configurationEventObserver.subscribeToShelfUpdated((shelfConfigurationUpdateEvent: ShelfConfigurationUpdatedEvent) =>
      this.updateShelfConfiguration(shelfConfigurationUpdateEvent.shelfConfiguration)
    )
  }

  private updateShelfConfiguration(shelfConfiguration: ShelfConfiguration): void {
    this.shelfConfiguration = shelfConfiguration
  }

  public ngOnDestroy(): void {
    this.shelfConfigurationEventSubscription.unsubscribe()
  }

  public updateShouldShowShelf(): void {
    this.shelfConfiguration.shouldShowShelf = !this.shelfConfiguration.shouldShowShelf
    this.configurationService.updateShelfConfiguration(this.shelfConfiguration).subscribe()
  }
}
