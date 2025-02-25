import { NgModule } from '@angular/core'
import { SharedModule } from 'src/app/shared/shared.module'
import { RouterModule, Routes } from '@angular/router'
import { MacrosComponent } from './components/macro-table/macros.component'
import { HttpMacroService } from '../../shared/services/http/http-macro.service'
import { MacroSettingsPageComponent } from './components/macro-settings-page/macro-settings-page.component'

const routes: Routes = [{ path: '', component: MacroSettingsPageComponent }]

@NgModule({
  declarations: [MacroSettingsPageComponent, MacrosComponent],
  imports: [SharedModule, RouterModule.forChild(routes)],
  providers: [HttpMacroService],
})
export class MacroSettingsModule {}
