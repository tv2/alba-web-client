import { NgModule } from '@angular/core'
import { SharedModule } from 'src/app/shared/shared.module'
import { RouterModule, Routes } from '@angular/router'
import { ShelfSettingsPageComponent } from './components/shelf-action-panel-settings-page/shelf-settings-page.component'
import { EditShelfActionPanelConfigurationComponent } from './components/edit-shelf-action-panel-configuration/edit-shelf-action-panel-configuration.component'
import { EditShelfActionPanelConfigurationDialogComponent } from './components/edit-shelf-action-panel-confinguration-dialog/edit-shelf-action-panel-configuration-dialog.component'
import { ProducerShelfModule } from '../../producer-shelf/producer-shelf.module'
import { StaticButtonsConfigurationCardComponent } from './components/static-buttons-configuration-card/static-buttons-configuration-card.component'
import { EditStaticButtonsDialogComponent } from './components/edit-static-buttons-dialog/edit-static-buttons-dialog.component'
import { EditStaticButtonsComponent } from './components/edit-static-buttons/edit-static-buttons.component'
import { ShelfActionPanelsConfigurationComponent } from './components/shelf-action-panels-configuration/shelf-action-panels-configuration.component'

const routes: Routes = [{ path: '', component: ShelfSettingsPageComponent }]

@NgModule({
    imports: [SharedModule, ProducerShelfModule, RouterModule.forChild(routes), ShelfSettingsPageComponent,
        EditShelfActionPanelConfigurationDialogComponent,
        EditShelfActionPanelConfigurationComponent,
        StaticButtonsConfigurationCardComponent,
        EditStaticButtonsDialogComponent,
        EditStaticButtonsComponent,
        ShelfActionPanelsConfigurationComponent],
    providers: [],
})
export class ShelfSettingsModule {}
