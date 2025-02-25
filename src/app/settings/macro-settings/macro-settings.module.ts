import { NgModule } from '@angular/core'
import { SharedModule } from 'src/app/shared/shared.module'
import { RouterModule, Routes } from '@angular/router'
import { MacroTableComponent } from './components/macro-table/macro-table.component'
import { HttpMacroService } from '../../shared/services/http/http-macro.service'
import { MacroSettingsPageComponent } from './components/macro-settings-page/macro-settings-page.component'

const routes: Routes = [{ path: '', component: MacroSettingsPageComponent }]

@NgModule({
  declarations: [MacroSettingsPageComponent, MacroTableComponent],
  imports: [SharedModule, RouterModule.forChild(routes)],
  providers: [HttpMacroService],
})
export class MacroSettingsModule {}
