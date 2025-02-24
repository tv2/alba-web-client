import { NgModule } from '@angular/core'
import { SharedModule } from 'src/app/shared/shared.module'
import { RouterModule, Routes } from '@angular/router'
import { MacroSettingsPageComponent } from './components/macro-settings-page/macro-settings-page.component'
import { HttpMacroService } from '../../shared/services/http/http-macro.service'

const routes: Routes = [{ path: '', component: MacroSettingsPageComponent }]

@NgModule({
  declarations: [MacroSettingsPageComponent],
  imports: [SharedModule, RouterModule.forChild(routes)],
  providers: [HttpMacroService],
})
export class MacroSettingsModule {}
