import { Injectable } from '@angular/core'
import { Observable, Subject, Subscriber } from 'rxjs'
import { ShelfConfiguration } from '../models/shelf-configuration'
import { StudioConfiguration } from '../models/studio-configuration'
import { ConfigurationService } from './configuration.service'
import { HttpConfigurationService } from './http/http-configuration-service'

/***
 This service works as a "temporary cache".
 If we receive many simultaneous calls to fetch a configuration, it will "pool" the request until the current call to the API is done.
 Once the call is done, the result will be emitted to all who wanted to fetch the configuration.
 This is done by wrapping the request in a new Observable which will emit once the API call is done.
 - This allows us to not change the contract of the ConfigurationService, but still lets us wait for an asynchronous call to finish.

 The reason for this not being a "StateService" like our other StateServices is because, at the time of writing, we don't emit events for when the configuration is changed.
 - This means that we need to re-fetch the configuration to ensure we are working with the newest data.
 - This is also why this is a "temporary" cache.
 - The responsibility of this class is simply to minimize the calls to the API when we have many simultaneous calls.
*/
@Injectable()
export class RequestCoalescingConfigurationService extends ConfigurationService {
  private readonly studioConfigurationSubject: Subject<StudioConfiguration> = new Subject()
  private isCurrentlyCallingStudioConfiguration: boolean = false

  private readonly shelfConfigurationSubject: Subject<ShelfConfiguration> = new Subject()
  private isCurrentlyCallingShelfConfiguration: boolean = false

  constructor(private readonly configurationService: HttpConfigurationService) {
    super()
  }

  public getStudioConfiguration(): Observable<StudioConfiguration> {
    return this.wrapInObservable((subscriber: Subscriber<StudioConfiguration>) => {
      this.studioConfigurationSubject.subscribe(studioConfiguration => {
        subscriber.next(studioConfiguration)
        subscriber.complete()
      })

      if (this.isCurrentlyCallingStudioConfiguration) {
        return
      }

      this.isCurrentlyCallingStudioConfiguration = true
      this.configurationService.getStudioConfiguration().subscribe(studio => {
        this.isCurrentlyCallingStudioConfiguration = false
        this.studioConfigurationSubject.next(studio)
      })
    })
  }

  private wrapInObservable<T>(callback: (subscriber: Subscriber<T>) => void): Observable<T> {
    return new Observable<T>(subscriber => {
      callback(subscriber)
      return {
        unsubscribe(): void {
          // Nothing to unsubscribe
        },
      }
    })
  }

  public getShelfConfiguration(): Observable<ShelfConfiguration> {
    return this.wrapInObservable((subscriber: Subscriber<ShelfConfiguration>) => {
      this.shelfConfigurationSubject.subscribe(shelfConfiguration => {
        subscriber.next(shelfConfiguration)
        subscriber.complete()
      })

      if (this.isCurrentlyCallingShelfConfiguration) {
        return
      }

      this.isCurrentlyCallingShelfConfiguration = true
      this.configurationService.getShelfConfiguration().subscribe(shelfConfiguration => {
        this.isCurrentlyCallingShelfConfiguration = false
        this.shelfConfigurationSubject.next(shelfConfiguration)
      })
    })
  }

  public updateShelfConfiguration(shelfConfiguration: ShelfConfiguration): Observable<void> {
    return this.configurationService.updateShelfConfiguration(shelfConfiguration)
  }

  public clearConfigurationCache(): Observable<void> {
    return this.configurationService.clearConfigurationCache()
  }
}
