import { NgModule } from '@angular/core'
import { SharedModule } from 'src/app/shared/shared.module'
import { RouterModule, Routes } from '@angular/router'
import { MacroHttpService } from '../../shared/services/http/macro-http.service'
import { MacroSettingsPageComponent } from './components/macro-settings-page/macro-settings-page.component'
import { EditMacroDialogComponent } from './components/edit-macro-dialog/edit-macro-dialog.component'
import { EditMacroComponent } from './components/edit-macro/edit-macro.component'
import { MacrosComponent } from './components/macros/macros.component'

const routes: Routes = [{ path: '', component: MacroSettingsPageComponent }]

@NgModule({
  declarations: [MacroSettingsPageComponent, MacrosComponent, EditMacroDialogComponent, EditMacroComponent],
  imports: [SharedModule, RouterModule.forChild(routes)],
  providers: [MacroHttpService],
})
export class MacroSettingsModule {}
