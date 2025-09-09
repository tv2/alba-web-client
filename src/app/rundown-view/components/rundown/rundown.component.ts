import { Component, ElementRef, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core'
import { Rundown } from '../../../core/models/rundown'
import { Segment } from '../../../core/models/segment'
import { RundownTimingContextStateService } from '../../../core/services/rundown-timing-context-state.service'
import { Logger } from '../../../core/abstractions/logger.service'
import { Part } from '../../../core/models/part'
import { RundownTimingContext } from '../../../core/models/rundown-timing-context'
import { Subscription } from 'rxjs'
import { PartEntityService } from '../../../core/services/models/part-entity.service'
import { RundownEventObserver } from 'src/app/core/services/rundown-event-observer.service'
import { EventSubscription, TypedEvent } from 'src/app/event-system/abstractions/event-observer.service'
import { ActionStateService } from '../../../shared/services/action-state.service'
import { Action } from '../../../shared/models/action'
import { Tv2Action, Tv2VideoClipAction } from '../../../shared/models/tv2-action'
import { PartEvent } from '../../../core/models/rundown-event'
import { RundownMode } from '../../../core/enums/rundown-mode'
import { RundownEventType } from '../../../core/models/rundown-event-type'
import { PlayoutContentType } from '../../../core/enums/playout-content-type'
import { NgFor, NgIf } from '@angular/common';
import { InvalidSegmentComponent } from '../invalid-segment/invalid-segment.component';
import { MiniShelfComponent } from '../mini-shelf/mini-shelf.component';
import { StickySegmentComponent } from '../sticky-segment/sticky-segment.component';
import { SegmentComponent } from '../segment/segment.component';

const SCROLL_VIEW_TO_SEGMENT_DELAY_IN_MS: number = 1000
const DEBOUNCE_EVENT_THRESHOLD_IN_MS: number = 200
const SCROLL_MARGIN_IN_PX: number = 140

@Component({
    selector: 'alba-rundown',
    templateUrl: './rundown.component.html',
    styleUrls: ['./rundown.component.scss'],
    standalone: true,
    imports: [
        NgFor,
        NgIf,
        InvalidSegmentComponent,
        MiniShelfComponent,
        StickySegmentComponent,
        SegmentComponent,
    ],
})
export class RundownComponent implements OnInit, OnDestroy, OnChanges {
  @Input()
  public rundown: Rundown
  public isAutoNextStarted: boolean = false
  public currentEpochTime: number = 0
  public remainingDurationInMsForOnAirPart?: number
  public startOffsetsInMsFromPlayheadForSegments: Record<string, number> = {}
  public isRundownActive: boolean

  private rundownTimingContextSubscription?: Subscription
  private readonly logger: Logger
  private readonly rundownEventSubscriptions: EventSubscription[] = []
  private videoClipActions: Tv2VideoClipAction[] = []
  private miniShelfSegments: Segment[] = []
  protected miniShelfSegmentActionMappings: Record<string, Tv2VideoClipAction> = {}
  private rundownActionsSubscription: Subscription
  private debounceTimer?: NodeJS.Timeout
  private highestPriorityEvent?: PartEvent
  private scrolledNextSegmentId?: string

  @ViewChild('segmentList')
  public segmentListElement: ElementRef<HTMLCanvasElement>

  constructor(
    private readonly rundownTimingContextStateService: RundownTimingContextStateService,
    private readonly partEntityService: PartEntityService,
    private readonly rundownEventObserver: RundownEventObserver,
    private readonly actionStateService: ActionStateService,
    private readonly hostViewportRef: ElementRef<HTMLElement>,
    logger: Logger
  ) {
    this.logger = logger.tag('RundownComponent')
  }

  public ngOnInit(): void {
    this.rundownTimingContextStateService
      .subscribeToRundownTimingContext(this.rundown.id)
      .then(rundownTimingContextObservable => rundownTimingContextObservable.subscribe(this.onRundownTimingContextChanged.bind(this)))
      .then(rundownTimingContextSubscription => (this.rundownTimingContextSubscription = rundownTimingContextSubscription))
      .catch(error => this.logger.data(error).error('Failed subscribing to rundown timing context changes.'))
    this.actionStateService
      .subscribeToRundownActions(this.rundown.id)
      .then(rundownActionsObservable => rundownActionsObservable.subscribe(this.onActionsChanged.bind(this)))
      .then(rundownActionsSubscription => (this.rundownActionsSubscription = rundownActionsSubscription))
      .catch(error => this.logger.data(error).error('Failed subscribing to rundown actions changes.'))
    this.subscribeToEventObserver()
    this.scrollViewToNextSegmentAfterDuration(SCROLL_VIEW_TO_SEGMENT_DELAY_IN_MS)
  }

  private scrollViewToNextSegmentAfterDuration(delayInMs: number): void {
    setTimeout(() => {
      const nextSegmentId: string | undefined = this.rundown.segments.find(segment => segment.isNext)?.id
      if (nextSegmentId) {
        this.scrollToSegment(nextSegmentId)
      }
    }, delayInMs)
  }

  private subscribeToEventObserver(): void {
    this.rundownEventSubscriptions.push(this.rundownEventObserver.subscribeToRundownTake(event => this.prioritizedDebounce(event)))
    this.rundownEventSubscriptions.push(this.rundownEventObserver.subscribeToRundownSetNext(event => this.prioritizedDebounce(event)))
    this.rundownEventSubscriptions.push(this.rundownEventObserver.subscribeToRundownReset(() => this.scrollViewToNextSegmentAfterDuration(SCROLL_VIEW_TO_SEGMENT_DELAY_IN_MS)))
  }

  private prioritizedDebounce(event: PartEvent): void {
    this.startDebounceTimer()
    const currentPriority: number = this.highestPriorityEvent ? this.getEventPriority(this.highestPriorityEvent) : 0
    const eventPriority: number = this.getEventPriority(event)
    if (eventPriority >= currentPriority) {
      this.highestPriorityEvent = event
    }
  }

  private startDebounceTimer(): void {
    this.clearDebounceTimer()
    this.debounceTimer = setTimeout(() => {
      this.clearDebounceTimer()
      if (!this.highestPriorityEvent) {
        return
      }

      const currentNextSegment: Segment | undefined = this.rundown.segments.find(segment => segment.isNext)
      if (currentNextSegment?.id === this.scrolledNextSegmentId) {
        return
      }

      this.scrollToSegment(this.highestPriorityEvent.segmentId)
      this.highestPriorityEvent = undefined
    }, DEBOUNCE_EVENT_THRESHOLD_IN_MS)
  }

  private clearDebounceTimer(): void {
    clearTimeout(this.debounceTimer)
    this.debounceTimer = undefined
  }

  private getEventPriority(event: TypedEvent): number {
    switch (event.type) {
      case RundownEventType.SET_NEXT:
        return 5
      case RundownEventType.TAKEN:
        return 4
      default:
        return 0
    }
  }

  public scrollToSegment(segmentId: string): void {
    const hostElement: HTMLElement | null = this.hostViewportRef.nativeElement
    if (!hostElement) {
      return
    }

    const segmentElement: HTMLElement | null = document.querySelector(`alba-segment[data-segment-id="${segmentId}"]`)
    if (!segmentElement || this.isInsideViewport(segmentElement, hostElement)) {
      return
    }

    hostElement.scrollTo({ top: this.getSegmentBoundaryPosition(segmentElement, hostElement), behavior: 'smooth' })
    this.scrolledNextSegmentId = segmentId
  }

  private isInsideViewport(element: HTMLElement, viewportElement: HTMLElement): boolean {
    const elementTop: number = element.offsetTop
    const elementBottom: number = elementTop + element.clientHeight
    const scrollTop: number = viewportElement.scrollTop
    const scrollBottom: number = scrollTop + viewportElement.clientHeight

    return elementTop >= scrollTop && elementBottom <= scrollBottom
  }

  private getSegmentBoundaryPosition(segmentElement: HTMLElement, viewportElement: HTMLElement): number {
    const isSegmentAboveViewport: boolean = viewportElement.scrollTop > segmentElement.offsetTop
    if (isSegmentAboveViewport) {
      return segmentElement.offsetTop - SCROLL_MARGIN_IN_PX
    }
    return segmentElement.offsetTop - (viewportElement.clientHeight - segmentElement.clientHeight - SCROLL_MARGIN_IN_PX)
  }

  private onRundownTimingContextChanged(rundownTimingContext: RundownTimingContext): void {
    this.currentEpochTime = rundownTimingContext.currentEpochTime
    const onAirPart: Part | undefined = this.rundown.segments.find(segment => segment.isOnAir)?.parts.find(part => part.isOnAir)

    this.remainingDurationInMsForOnAirPart = onAirPart ? this.partEntityService.getExpectedDuration(onAirPart) - rundownTimingContext.playedDurationInMsForOnAirPart : undefined
    this.startOffsetsInMsFromPlayheadForSegments = this.getStartOffsetsInMsFromPlayheadForSegments(rundownTimingContext)
  }

  private onActionsChanged(actions: Action[]): void {
    this.videoClipActions = actions.filter((action): action is Tv2VideoClipAction => (action as Tv2Action).metadata?.playoutContent.type === PlayoutContentType.VIDEO_CLIP)
    this.updateMiniShelfSegmentActionMappings()
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if ('rundown' in changes) {
      this.updateMiniShelfSegments()
      this.updateMiniShelfSegmentActionMappings()
      this.setIfRundownIsActive()
      this.updateIsAutoNextStarted()
    }
  }

  private setIfRundownIsActive(): void {
    // TODO in SOF-1568: "isRundownActive" is not a suitable name for also including REHEARSAL.
    this.isRundownActive = [RundownMode.ACTIVE, RundownMode.REHEARSAL].includes(this.rundown.mode)
  }

  private updateIsAutoNextStarted(): void {
    const onAirPart: Part | undefined = this.rundown.segments.find(segment => segment.isOnAir)?.parts.find(part => part.isOnAir)
    this.isAutoNextStarted = !!onAirPart?.autoNext
  }

  private getStartOffsetsInMsFromPlayheadForSegments(rundownTimingContext: RundownTimingContext): Record<string, number> {
    const remainingDurationInMsForOnAirSegment = this.getRemainingDurationInMsForOnAirPart(rundownTimingContext)
    return Object.fromEntries(
      Object.entries<number>(rundownTimingContext.startOffsetsInMsFromNextCursorForSegments).map(([segmentId, startOffsetInMs]) => [segmentId, startOffsetInMs + remainingDurationInMsForOnAirSegment])
    )
  }

  private getRemainingDurationInMsForOnAirPart(rundownTimingContext: RundownTimingContext): number {
    if (!rundownTimingContext.onAirSegmentId) {
      return 0
    }
    const expectedDurationInMsForOnAirSegment: number = rundownTimingContext.expectedDurationsInMsForSegments[rundownTimingContext.onAirSegmentId] ?? 0
    return Math.max(0, expectedDurationInMsForOnAirSegment - rundownTimingContext.playedDurationInMsForOnAirSegment)
  }

  public trackSegment(_: number, segment: Segment): string {
    return segment.id
  }

  private updateMiniShelfSegments(): void {
    this.miniShelfSegments = this.rundown.segments.filter(segment => segment.metadata?.miniShelfVideoClipFile)
  }

  private updateMiniShelfSegmentActionMappings(): void {
    this.miniShelfSegmentActionMappings = this.miniShelfSegments.reduce(this.miniShelfSegmentsReducer.bind(this), {})
  }

  private miniShelfSegmentsReducer(actionMap: Record<string, Tv2VideoClipAction>, segment: Segment): Record<string, Tv2VideoClipAction> {
    const videoClipFile: string | undefined = segment.metadata?.miniShelfVideoClipFile
    if (!videoClipFile) return actionMap

    const action: Tv2VideoClipAction | undefined = this.videoClipActions.find(action => {
      return action.metadata?.fileName === videoClipFile && action.name === segment.name
    })

    return action ? { ...actionMap, [segment.id]: action } : actionMap
  }

  public get isActiveOrRehearsal(): boolean {
    return [RundownMode.ACTIVE, RundownMode.REHEARSAL].includes(this.rundown.mode)
  }

  public ngOnDestroy(): void {
    this.rundownTimingContextSubscription?.unsubscribe()
    this.rundownEventSubscriptions.forEach(subscription => subscription.unsubscribe)
    this.rundownActionsSubscription?.unsubscribe()
  }
}
