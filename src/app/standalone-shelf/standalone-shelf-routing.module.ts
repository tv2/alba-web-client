import { RouterModule, Routes } from '@angular/router'
import { StandaloneActionShelfComponent } from './components/standalone-action-shelf/standalone-action-shelf.component'
import { NgModule } from '@angular/core'

export enum StandaloneShelfPaths {
  ACTION_SHELF = 'ACTION_SHELF',
}

const routes: Routes = [
  {
    path: '',
    component: StandaloneActionShelfComponent,
  },
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StandaloneShelfRoutingModule {}
