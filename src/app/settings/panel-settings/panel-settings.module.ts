import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { PanelSettingsPageComponent } from './components/panel-settings-page/panel-settings-page.component'
import { RouterModule, Routes } from '@angular/router'

const routes: Routes = [{ path: '', component: PanelSettingsPageComponent }]

@NgModule({
  declarations: [PanelSettingsPageComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class PanelSettingsModule {}
