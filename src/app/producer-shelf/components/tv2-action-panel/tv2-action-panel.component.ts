import { Component, EventEmitter, HostBinding, Input, OnChanges, Output, SimpleChanges } from '@angular/core'
import { Segment } from 'src/app/core/models/segment'
import { Tv2Action } from '../../../shared/models/tv2-action'
import { ActionRankService } from '../../../shared/services/action-rank.service'

@Component({
  selector: 'sofie-tv2-action-panel',
  templateUrl: './tv2-action-panel.component.html',
  styleUrls: ['./tv2-action-panel.component.scss'],
})
export class Tv2ActionPanelComponent implements OnChanges {
  @Input()
  public title: string

  @Input()
  public actions: Tv2Action[]

  @Input()
  public actionRankForOnAirPart?: number

  @Input()
  public onAirPartIndex?: number

  @Input()
  @HostBinding('class.scrollable')
  public isScrollable: boolean = true

  @Output()
  public executeAction: EventEmitter<Tv2Action> = new EventEmitter()

  protected actionIdNearestToOnAirPart?: string
  protected isPastLastAction: boolean = false

  public constructor(private readonly actionRankService: ActionRankService) {}

  public onExecuteAction(action: Tv2Action): void {
    this.executeAction.emit(action)
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if ('actionRankForOnAirPart' in changes || 'actions' in changes) {
      this.updatePlayheadPosition(this.actionRankForOnAirPart)
    }
  }

  private updatePlayheadPosition(actionRankForOnAirPart: number | undefined): void {
    if (actionRankForOnAirPart === undefined) {
      this.actionIdNearestToOnAirPart = undefined
      this.isPastLastAction = false
      return
    }
    this.actionIdNearestToOnAirPart = this.actions.find(action => action.rank >= actionRankForOnAirPart)?.id

    const highestActionRank = this.actions.reduce((highestActionRank, action) => Math.max(highestActionRank, action.rank), 0)
    this.isPastLastAction = highestActionRank < actionRankForOnAirPart

    // TODO: Add scroll
  }

  public trackAction(_index: number, action: Tv2Action): string {
    return action.id
  }
}
