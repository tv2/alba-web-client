import { Component } from '@angular/core'
import { PageComponent } from '../../../../shared/components/page/page.component';
import { UnderDevelopmentBannerComponent } from '../../../../shared/components/banner/under-development-banner.component';
import { InewsIngestSettingsConfigurationComponent } from '../inews-ingest-settings-configuration/inews-ingest-settings-configuration.component';

@Component({
    selector: 'alba-ingest-settings-page',
    templateUrl: './ingest-settings-page.component.html',
    styleUrls: ['./ingest-settings-page.component.scss'],
    standalone: true,
    imports: [
        PageComponent,
        UnderDevelopmentBannerComponent,
        InewsIngestSettingsConfigurationComponent,
    ],
})
export class IngestSettingsPageComponent {}
