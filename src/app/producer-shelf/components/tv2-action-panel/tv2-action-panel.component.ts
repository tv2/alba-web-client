import { Component, ElementRef, EventEmitter, HostBinding, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core'
import { Tv2Action, Tv2Binding, Tv2BindingType } from '../../../shared/models/tv2-action'
import { ActionRankService } from '../../../shared/services/action-rank.service'

const SCROLL_VIEW_TO_ACTION_DELAY_IN_MS: number = 1000
const SCROLL_MARGIN_IN_PX: number = 60

@Component({
  selector: 'sofie-tv2-action-panel',
  templateUrl: './tv2-action-panel.component.html',
  styleUrls: ['./tv2-action-panel.component.scss'],
})
export class Tv2ActionPanelComponent implements OnInit, OnChanges {
  @Input()
  public title: string

  @Input()
  public actions: Tv2Binding[]

  @Input()
  public actionRankForOnAirPart?: number

  @Input()
  public actionIdsWithPiecesOnAir: string[] = []

  @Input()
  @HostBinding('class.scrollable')
  public isScrollable: boolean = true

  @Input()
  @HostBinding('class.center-actions')
  public centerActions: boolean = false

  @HostBinding('style.width')
  protected nonScrollableWidth: string

  @ViewChild('actionsContainer')
  public actionsViewportRef: ElementRef<HTMLElement>

  @Output()
  public executeAction: EventEmitter<Tv2Binding> = new EventEmitter()

  protected actionRankForPartAfterOnAirPart: number = 0
  protected actionIdNearestToOnAirPart?: string
  protected isPastLastAction: boolean = false

  constructor(private readonly actionRankService: ActionRankService) {}

  public onExecuteAction(action: Tv2Binding): void {
    this.executeAction.emit(action)
  }

  public ngOnInit(): void {
    setTimeout(() => this.scrollActionIntoView(this.actionIdNearestToOnAirPart ?? ''), SCROLL_VIEW_TO_ACTION_DELAY_IN_MS)
  }

  @HostListener('window:resize')
  private setNonScrollableWidth(): void {
    if (this.isScrollable) {
      this.nonScrollableWidth = ''
      return
    }

    // These values are currently taken from the ActionCardComponent.
    const actionWidth: number = 130
    const actionHeight: number = 100
    const gapBetweenActions: number = 12
    const paddingWidth: number = 20
    const paddingHeight: number = 125

    const numberOfActionsPossibleToFitInAColumn: number = Math.ceil((window.innerHeight - paddingHeight * 2) / actionHeight)
    const columnsRequired: number = Math.ceil(this.actions.length / numberOfActionsPossibleToFitInAColumn)
    this.nonScrollableWidth = `${columnsRequired * actionWidth + (columnsRequired * gapBetweenActions - gapBetweenActions) + paddingWidth * 2}px`
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if ('actionRankForOnAirPart' in changes || 'actions' in changes) {
      const actionIdNearestToOnAirPart: string | undefined = this.getActionIdNearestToOnAirPart(this.actionRankForOnAirPart)
      this.updateIsPastLastAction(this.actionRankForOnAirPart)

      if (actionIdNearestToOnAirPart !== this.actionIdNearestToOnAirPart) {
        this.scrollActionIntoView(actionIdNearestToOnAirPart ?? '')
      }
      this.actionIdNearestToOnAirPart = actionIdNearestToOnAirPart
      this.actionRankForPartAfterOnAirPart = this.getActionRankForPartAfterOnAirPart()
    }

    if ('actions' in changes) {
      this.setNonScrollableWidth()
    }
  }

  private getActionIdNearestToOnAirPart(actionRankForOnAirPart: number | undefined): string | undefined {
    if (actionRankForOnAirPart === undefined) {
      return undefined
    }
    return this.actions.find(action => action.bindingType === Tv2BindingType.ACTION_BINDING && action.rank >= actionRankForOnAirPart)?.id
  }

  private updateIsPastLastAction(actionRankForOnAirPart: number | undefined): void {
    if (actionRankForOnAirPart === undefined) {
      this.isPastLastAction = false
      return
    }
    const tv2Actions: Tv2Action[] = this.actions.filter(action => action.bindingType === Tv2BindingType.ACTION_BINDING) as Tv2Action[]
    const highestActionRank: number = tv2Actions.reduce((highestActionRank, action) => Math.max(highestActionRank, action.rank), 0)
    this.isPastLastAction = highestActionRank < actionRankForOnAirPart
  }

  private scrollActionIntoView(actionId: string): void {
    const actionsViewport: HTMLElement | null = this.actionsViewportRef?.nativeElement
    if (!actionsViewport) {
      return
    }

    if (this.isPastLastAction) {
      const lastPlayheadElement: HTMLElement | null = actionsViewport.lastElementChild as HTMLElement | null
      const leftPositionInPx: number = lastPlayheadElement?.offsetLeft ?? 0
      actionsViewport.scrollTo({ left: leftPositionInPx, behavior: 'smooth' })
      return
    }

    const actionElement: HTMLElement | null = actionsViewport.querySelector(`[data-action-id="${actionId}"]`)
    const leftPositionInPx: number = (actionElement?.offsetLeft ?? 0) - SCROLL_MARGIN_IN_PX
    actionsViewport.scrollTo({ left: leftPositionInPx, behavior: 'smooth' })
  }

  private getActionRankForPartAfterOnAirPart(): number {
    return this.actionRankForOnAirPart === undefined ? 0 : this.actionRankService.getActionRankAfter(this.actionRankForOnAirPart)
  }

  public trackAction(_index: number, action: Tv2Binding): string {
    return action.id
  }

  public getActionRank(action: Tv2Binding): number {
    if (action.bindingType !== Tv2BindingType.ACTION_BINDING) {
      return 0
    }
    return action.rank
  }
}
