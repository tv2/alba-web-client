import { Rundown } from '../models/rundown'
import { BehaviorSubject, Observable, Subscription, SubscriptionLike } from 'rxjs'
import { RundownStateService } from './rundown-state.service'
import { RundownTimingService } from './rundown-timing.service'
import { RundownTimingContext } from '../models/rundown-timing-context'
import { Injectable } from '@angular/core'
import { Segment } from '../models/segment'
import { RundownMode } from '../enums/rundown-mode'
import { TimeService } from '../abstractions/time-service'
import { RundownEntityService } from './models/rundown-entity.service'
import { Piece } from '../models/piece'
import { Media } from '../../shared/services/media'
import { MediaStateService } from '../../shared/services/media-state.service'

const HIGH_RESOLUTION_INTERVAL_DURATION_IN_MS: number = Math.floor(1000 / 30)
const LOW_RESOLUTION_INTERVAL_DURATION_IN_MS: number = Math.floor(1000 / 4)
const VIDEO_CLIP_DURATION_CUT_OFF_IN_MS: number = 5000 // This is a hardcoded value decided by TV2 to subtract from the remaining duration of video clips.

@Injectable()
export class RundownTimingContextStateService {
  private timeResolutionTimerId?: ReturnType<typeof setTimeout>
  private readonly rundownSubscriptions: Map<string, SubscriptionLike> = new Map()
  private readonly rundowns: Map<string, Rundown> = new Map()
  private readonly rundownTimingContextSubjects: Map<string, BehaviorSubject<RundownTimingContext>> = new Map()

  constructor(
    private readonly rundownEntityService: RundownEntityService,
    private readonly rundownStateService: RundownStateService,
    private readonly rundownTimingService: RundownTimingService,
    private readonly timeService: TimeService,
    private readonly mediaStateService: MediaStateService
  ) {
    this.onTimeTick()
  }

  private onTimeTick(): void {
    const currentEpochTime: number = this.timeService.getTime()
    this.rundowns.forEach(rundown => this.updateRundownTimingContextWithEpochTime(rundown, currentEpochTime))
    this.rescheduleTimeTick()
  }

  private updateRundownTimingContextWithEpochTime(rundown: Rundown, currentEpochTime: number): void {
    const rundownTimingContextSubject: BehaviorSubject<RundownTimingContext> | undefined = this.getRundownTimingContextSubject(rundown.id)
    if (!rundownTimingContextSubject) {
      return
    }
    const previousRundownTimingContext: RundownTimingContext = rundownTimingContextSubject.value
    const expectedStartEpochTimeForRundown: number = this.rundownTimingService.getExpectedStartEpochTimeForRundown(
      rundown,
      previousRundownTimingContext.expectedDurationInMsForRundown,
      currentEpochTime
    )
    const playedDurationInMsForOnAirPart: number = this.rundownTimingService.getPlayedDurationInMsForOnAirPart(rundown, currentEpochTime)
    const playedDurationInMsForOnAirSegment: number = this.rundownTimingService.getPlayedDurationInMsForOnAirSegment(rundown, currentEpochTime)
    const durationInMsSpentInOnAirSegment: number = this.rundownTimingService.getDurationInMsSpentInOnAirSegment(rundown, currentEpochTime)
    const remainingDurationInMsForRundown: number = this.rundownTimingService.getRemainingDurationInMsForRundown(
      rundown,
      previousRundownTimingContext.expectedDurationsInMsForSegments,
      playedDurationInMsForOnAirSegment
    )
    const expectedEndEpochTimeForRundown: number = this.rundownTimingService.getExpectedEndEpochTimeForRundown(
      rundown,
      previousRundownTimingContext.expectedDurationInMsForRundown,
      remainingDurationInMsForRundown,
      currentEpochTime
    )
    const remainingDurationInMsForActiveMedia: number | undefined = this.getRemainingDurationOfActiveVideoClipInMs(rundown, currentEpochTime)
    const rundownTimingContext: RundownTimingContext = {
      ...previousRundownTimingContext,
      currentEpochTime,
      expectedStartEpochTimeForRundown,
      expectedEndEpochTimeForRundown,
      playedDurationInMsForOnAirPart,
      playedDurationInMsForOnAirSegment,
      durationInMsSpentInOnAirSegment,
      remainingDurationInMsForRundown,
      remainingDurationInMsForActiveMedia,
    }
    rundownTimingContextSubject.next(rundownTimingContext)
  }

  private getRundownTimingContextSubject(rundownId: string): BehaviorSubject<RundownTimingContext> | undefined {
    const rundownTimingContextSubject: BehaviorSubject<RundownTimingContext> | undefined = this.rundownTimingContextSubjects.get(rundownId)
    if (!rundownTimingContextSubject) {
      return
    }
    const wasRemoved: boolean = this.removeSubjectIfItHasNoObserversOrSubscriptions(rundownTimingContextSubject, rundownId).wasRemoved
    return wasRemoved ? undefined : rundownTimingContextSubject
  }

  private removeSubjectIfItHasNoObserversOrSubscriptions(rundownTimingContextSubject: BehaviorSubject<RundownTimingContext>, rundownId: string): { wasRemoved: boolean } {
    if (rundownTimingContextSubject.observed) {
      return { wasRemoved: false }
    }
    if (this.isDuringSetupOfSubscription(rundownId)) {
      return { wasRemoved: false }
    }
    rundownTimingContextSubject.unsubscribe()
    this.rundownTimingContextSubjects.delete(rundownId)
    this.rundownSubscriptions.get(rundownId)?.unsubscribe()
    this.rundownSubscriptions.delete(rundownId)
    this.rundowns.delete(rundownId)
    return { wasRemoved: true }
  }

  private isDuringSetupOfSubscription(rundownId: string): boolean {
    return !this.rundownSubscriptions.has(rundownId)
  }

  private rescheduleTimeTick(): void {
    clearTimeout(this.timeResolutionTimerId)
    const timeTickDurationInMs: number = this.isAllRundownsInactive() ? LOW_RESOLUTION_INTERVAL_DURATION_IN_MS : HIGH_RESOLUTION_INTERVAL_DURATION_IN_MS
    this.timeResolutionTimerId = setTimeout(this.onTimeTick.bind(this), timeTickDurationInMs)
  }

  private isAllRundownsInactive(): boolean {
    return [...this.rundowns.values()].every(rundown => rundown.mode === RundownMode.INACTIVE)
  }

  public async subscribeToRundownTimingContext(rundownId: string): Promise<Observable<RundownTimingContext>> {
    const rundownTimingContextSubject: BehaviorSubject<RundownTimingContext> = await this.createRundownTimingContextSubject(rundownId)
    return rundownTimingContextSubject.asObservable()
  }

  private async createRundownTimingContextSubject(rundownId: string): Promise<BehaviorSubject<RundownTimingContext>> {
    const rundownTimingContextSubject: BehaviorSubject<RundownTimingContext> | undefined = this.rundownTimingContextSubjects.get(rundownId)
    if (rundownTimingContextSubject) {
      return rundownTimingContextSubject
    }
    const emptyRundownTimingContextSubject: BehaviorSubject<RundownTimingContext> = this.createEmptyRundownTimingContextSubject()
    this.rundownTimingContextSubjects.set(rundownId, emptyRundownTimingContextSubject)
    const rundownObservable: Observable<Rundown | undefined> = await this.rundownStateService.subscribeToRundown(rundownId)
    const rundownSubscription: Subscription = rundownObservable.subscribe(rundown => this.onRundownChanged(rundownId, rundown))
    this.rundownSubscriptions.set(rundownId, rundownSubscription)
    return emptyRundownTimingContextSubject
  }

  private createEmptyRundownTimingContextSubject(): BehaviorSubject<RundownTimingContext> {
    return new BehaviorSubject(this.createEmptyRundownTimingContext())
  }

  private createEmptyRundownTimingContext(): RundownTimingContext {
    return {
      currentEpochTime: this.timeService.getTime(),
      durationInMsSpentInOnAirSegment: 0,
      expectedDurationInMsForRundown: 0,
      expectedEndEpochTimeForRundown: 0,
      expectedStartEpochTimeForRundown: 0,
      playedDurationInMsForOnAirPart: 0,
      playedDurationInMsForOnAirSegment: 0,
      remainingDurationInMsForRundown: 0,
      expectedDurationsInMsForSegments: {},
      startOffsetsInMsFromNextCursorForSegments: {},
    }
  }

  private onRundownChanged(rundownId: string, rundown: Rundown | undefined): void {
    const rundownTimingContextSubject: BehaviorSubject<RundownTimingContext> | undefined = this.getRundownTimingContextSubject(rundownId)
    if (!rundownTimingContextSubject) {
      return
    }
    if (!rundown) {
      rundownTimingContextSubject.next(this.createEmptyRundownTimingContext())
      return
    }
    const onAirSegment: Segment | undefined = rundown.segments.find(segment => segment.isOnAir)
    const currentEpochTime: number = this.timeService.getTime()
    const expectedDurationsInMsForSegments: Record<string, number> = this.rundownTimingService.getExpectedDurationInMsForSegments(rundown)
    const expectedDurationInMsForRundown: number = this.rundownTimingService.getExpectedDurationInMsForRundown(rundown, expectedDurationsInMsForSegments)
    const expectedStartEpochTimeForRundown: number = this.rundownTimingService.getExpectedStartEpochTimeForRundown(rundown, expectedDurationInMsForRundown, currentEpochTime)
    const playedDurationInMsForOnAirPart: number = this.rundownTimingService.getPlayedDurationInMsForOnAirPart(rundown, currentEpochTime)
    const playedDurationInMsForOnAirSegment: number = this.rundownTimingService.getPlayedDurationInMsForOnAirSegment(rundown, currentEpochTime)
    const durationInMsSpentInOnAirSegment: number = this.rundownTimingService.getDurationInMsSpentInOnAirSegment(rundown, currentEpochTime)
    const remainingDurationInMsForRundown: number = this.rundownTimingService.getRemainingDurationInMsForRundown(rundown, expectedDurationsInMsForSegments, playedDurationInMsForOnAirSegment)
    const expectedEndEpochTimeForRundown: number = this.rundownTimingService.getExpectedEndEpochTimeForRundown(
      rundown,
      expectedDurationInMsForRundown,
      remainingDurationInMsForRundown,
      currentEpochTime
    )
    const startOffsetsInMsFromNextCursorForSegments: Record<string, number> = this.rundownTimingService.getStartOffsetsInMsFromNextCursorForSegments(rundown, expectedDurationsInMsForSegments)
    const remainingDurationInMsForActiveMedia: number | undefined = this.getRemainingDurationOfActiveVideoClipInMs(rundown, currentEpochTime)
    const rundownTimingContext: RundownTimingContext = {
      onAirSegmentId: onAirSegment?.id,
      currentEpochTime,
      expectedDurationInMsForRundown,
      expectedStartEpochTimeForRundown,
      expectedEndEpochTimeForRundown,
      remainingDurationInMsForRundown,
      playedDurationInMsForOnAirSegment,
      durationInMsSpentInOnAirSegment,
      playedDurationInMsForOnAirPart,
      expectedDurationsInMsForSegments,
      startOffsetsInMsFromNextCursorForSegments,
      remainingDurationInMsForActiveMedia,
    }
    rundownTimingContextSubject.next(rundownTimingContext)
    this.rundowns.set(rundown.id, rundown)
  }

  private getRemainingDurationOfActiveVideoClipInMs(rundown: Rundown, currentEpochTime: number): number | undefined {
    const activeVideoClipPiece: Piece | undefined = this.rundownEntityService.getActiveVideoClipPiece(rundown)
    if (!activeVideoClipPiece) {
      return
    }

    const videoClipMedia: Media | undefined = this.mediaStateService.getMedia(activeVideoClipPiece.metadata?.sourceName ?? '')
    if (!videoClipMedia) {
      return
    }
    return this.rundownTimingService.getRemainingDurationInMsForMedia(videoClipMedia, {
      startEpochTimestamp: activeVideoClipPiece.executedAt,
      currentEpochTime,
      cutOffDurationInMs: VIDEO_CLIP_DURATION_CUT_OFF_IN_MS,
    })
  }
}
