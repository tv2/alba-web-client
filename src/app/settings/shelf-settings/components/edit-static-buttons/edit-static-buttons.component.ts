import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop'
import { Tv2Action } from '../../../../shared/models/tv2-action'

import { ActionBoxComponent } from '../../../../shared/components/action-box/action-box.component'
import { TooltipDirective } from '../../../../shared/directives/tooltip.directive'
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component'
import { ButtonComponent } from '../../../../shared/components/button/button.component'
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component'
import { ActionSelectorComponent } from '../../../../shared/components/action-selector/action-selector.component'
import { TextTooltipComponent } from '../../../../shared/components/text-tooltip/text-tooltip.component'
import { StaticAction } from '../../../../shared/models/static-action'

@Component({
  selector: 'alba-edit-static-buttons',
  templateUrl: './edit-static-buttons.component.html',
  styleUrls: ['./edit-static-buttons.component.scss'],
  imports: [ActionBoxComponent, TooltipDirective, ButtonGroupComponent, ButtonComponent, SpacerComponent, ActionSelectorComponent, TextTooltipComponent, DragDropModule],
})
export class EditStaticButtonsComponent implements OnInit {
  @Input()
  public selectedStaticActions?: StaticAction[]

  @Output() public onSave: EventEmitter<StaticAction[]> = new EventEmitter()
  @Output() public onCancel: EventEmitter<void> = new EventEmitter()

  public updatedSelectedStaticActions: StaticAction[] = []
  public selectedStaticAction: StaticAction

  public ngOnInit(): void {
    if (this.selectedStaticActions) {
      this.selectedStaticActions.forEach(action => this.updatedSelectedStaticActions.push(action))
    }
  }

  public addSelectedAction(action: Tv2Action): void {
    this.selectedStaticAction = { action, rank: 0 }
    if (this.updatedSelectedStaticActions.includes(this.selectedStaticAction)) {
      return
    }
    this.updatedSelectedStaticActions.push(this.selectedStaticAction)
    this.updateStaticActionRanks()
  }

  public removeAction(staticActionRank: number): void {
    this.updatedSelectedStaticActions = this.updatedSelectedStaticActions.filter(staticAction => staticAction.rank !== staticActionRank)
  }

  public dropDraggedItem(event: CdkDragDrop<Tv2Action[]>): void {
    moveItemInArray(this.updatedSelectedStaticActions, event.previousIndex, event.currentIndex)
    this.updateStaticActionRanks()
  }

  public updateStaticActionRanks(): void {
    this.updatedSelectedStaticActions.forEach((staticAction, index) => {
      staticAction.rank = index + 1
    })
  }

  public save(): void {
    this.onSave.emit(this.updatedSelectedStaticActions)
  }

  public cancel(): void {
    this.onCancel.emit()
  }
}
