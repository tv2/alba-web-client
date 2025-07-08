import { RouterModule, Routes } from '@angular/router'
import { StandaloneActionShelfComponent } from './components/standalone-action-shelf/standalone-action-shelf.component'
import { NgModule } from '@angular/core'

export enum StandalonePaths {
  ACTION_SHELF = 'action-shelf',
}

const routes: Routes = [
  {
    path: StandalonePaths.ACTION_SHELF,
    component: StandaloneActionShelfComponent,
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StandaloneRoutingModule {}
