import { NgModule } from '@angular/core'
import { IngestSettingsPageComponent } from './components/ingest-settings-page/ingest-settings-page.component'
import { RouterModule, Routes } from '@angular/router'
import { SharedModule } from '../../shared/shared.module'
import { InewsIngestSettingsConfigurationComponent } from './components/inews-ingest-settings-configuration/inews-ingest-settings-configuration.component'
import { InewsIngestConfigurationService } from './services/inews-ingest-configuration-service'
import { InewsIngestConfigurationParser } from './services/inews-ingest-configuration-parser'
import { EditInewsIngestQueueSubscriptionComponent } from './components/edit-inews-ingest-queue-subscription/edit-inews-ingest-queue-subscription.component'
import { EditInewsIngestQueueSubscriptionDialogComponent } from './components/edit-inews-ingest-queue-subscription-dialog/edit-inews-ingest-queue-subscription-dialog.component'
import { IngestEventObserver } from './services/ingest-event-observer.service'
import { IngestEventParser } from './services/ingest-event-parser.service'

const routes: Routes = [{ path: '', component: IngestSettingsPageComponent }]

@NgModule({
  declarations: [IngestSettingsPageComponent, InewsIngestSettingsConfigurationComponent, EditInewsIngestQueueSubscriptionComponent, EditInewsIngestQueueSubscriptionDialogComponent],
  imports: [SharedModule, RouterModule.forChild(routes)],
  providers: [InewsIngestConfigurationService, InewsIngestConfigurationParser, IngestEventObserver, IngestEventParser],
})
export class IngestSettingsModule {}
