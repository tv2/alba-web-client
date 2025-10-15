import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { Tv2Action } from '../../../../shared/models/tv2-action'

import { ActionBoxComponent } from '../../../../shared/components/action-box/action-box.component'
import { TooltipDirective } from '../../../../shared/directives/tooltip.directive'
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component'
import { ButtonComponent } from '../../../../shared/components/button/button.component'
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component'
import { ActionSelectorComponent } from '../../../../shared/components/action-selector/action-selector.component'
import { TextTooltipComponent } from '../../../../shared/components/text-tooltip/text-tooltip.component'
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop'

@Component({
  selector: 'alba-edit-static-buttons',
  templateUrl: './edit-static-buttons.component.html',
  styleUrls: ['./edit-static-buttons.component.scss'],
  imports: [ActionBoxComponent, TooltipDirective, ButtonGroupComponent, ButtonComponent, SpacerComponent, ActionSelectorComponent, TextTooltipComponent, CdkDropList, CdkDrag],
})
export class EditStaticButtonsComponent implements OnInit {
  @Input()
  public selectedStaticActions?: Tv2Action[]

  @Output() public onSave: EventEmitter<Tv2Action[]> = new EventEmitter()
  @Output() public onCancel: EventEmitter<void> = new EventEmitter()

  public updatedSelectedStaticActions: Tv2Action[] = []
  public selectedAction: Tv2Action

  public ngOnInit(): void {
    if (this.selectedStaticActions) {
      this.selectedStaticActions.forEach(action => this.updatedSelectedStaticActions.push(action))
    }
  }

  public addSelectedAction(action: Tv2Action): void {
    this.selectedAction = action
    if (this.updatedSelectedStaticActions.includes(this.selectedAction)) {
      return
    }
    this.updatedSelectedStaticActions.push(this.selectedAction)
  }

  public removeAction(actionToRemove: Tv2Action): void {
    this.updatedSelectedStaticActions = this.updatedSelectedStaticActions.filter(action => action.id !== actionToRemove.id)
  }

  public dropDraggedItem(event: CdkDragDrop<Tv2Action[]>): void {
    moveItemInArray(this.updatedSelectedStaticActions, event.previousIndex, event.currentIndex)
  }

  public save(): void {
    this.onSave.emit(this.updatedSelectedStaticActions)
  }

  public cancel(): void {
    this.onCancel.emit()
  }
}
