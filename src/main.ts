import { enableProdMode, importProvidersFrom } from '@angular/core'
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic'


import { environment } from './environments/environment'
import { DeviceDetectorService } from './app/shared/services/device-detector.service';
import { CommonModule } from '@angular/common';
import { BrowserModule, bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app/app-routing.module';
import { CoreModule } from './app/core/core.module';
import { SharedModule } from './app/shared/shared.module';
import { AppComponent } from './app/app.component';

if (environment.production) {
  enableProdMode()
}

bootstrapApplication(AppComponent, {
    providers: [
        importProvidersFrom(CommonModule, BrowserModule, AppRoutingModule, CoreModule, SharedModule),
        DeviceDetectorService,
        provideAnimations(),
    ]
})
  .catch(error => console.error(error)) // eslint-disable-line no-console -- console.error is used here since dependency injection is not set up at this point in time.
