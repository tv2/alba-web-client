import { NgModule } from '@angular/core'
import { CommonModule, NgOptimizedImage } from '@angular/common'
import { ProducerShelfComponent } from './components/producer-shelf/producer-shelf.component'
import { SharedModule } from '../shared/shared.module'
import { KeyboardModule } from '../keyboard/keyboard.module'
import { Tv2ActionPanelComponent } from './components/tv2-action-panel/tv2-action-panel.component'
import { Tv2ActionCardComponent } from './components/tv2-action-card/tv2-action-card.component'
import { ActionPlayheadComponent } from './components/action-playhead/action-playhead.component'
import { ActionPanelsComponent } from './components/action-panels/action-panels.component'
import { QuickActionsComponent } from './components/static-buttons/quick-actions.component'

@NgModule({
  declarations: [ProducerShelfComponent, Tv2ActionPanelComponent, Tv2ActionCardComponent, ActionPlayheadComponent, ActionPanelsComponent, QuickActionsComponent],
  imports: [CommonModule, SharedModule, KeyboardModule, NgOptimizedImage],
  exports: [ProducerShelfComponent, Tv2ActionCardComponent, Tv2ActionPanelComponent, ActionPanelsComponent, QuickActionsComponent],
})
export class ProducerShelfModule {}
