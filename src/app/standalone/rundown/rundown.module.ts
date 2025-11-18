import { NgModule } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { RundownClockComponent } from './components/rundown-clock/rundown-clock.component'
import { RundownActionsComponent } from './components/rundown-actions/rundown-actions.component'

const routes: Routes = [
  {
    path: 'clock',
    loadComponent: () => RundownClockComponent,
  },
  {
    path: 'actions',
    loadComponent: () => RundownActionsComponent,
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class RundownModule {}
