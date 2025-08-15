import { Component, ElementRef, Input, OnChanges, OnDestroy, OnInit, SimpleChange, SimpleChanges } from '@angular/core'
import { Rundown } from '../../../core/models/rundown'
import { Piece, PieceMetadata } from '../../../core/models/piece'
import { Part } from '../../../core/models/part'
import { Segment } from '../../../core/models/segment'
import { PartEntityService } from '../../../core/services/models/part-entity.service'
import { RundownTimingContextStateService } from '../../../core/services/rundown-timing-context-state.service'
import { Subscription } from 'rxjs'
import { Logger } from '../../../core/abstractions/logger.service'
import { RundownTimingContext } from '../../../core/models/rundown-timing-context'
import { TakeMode } from '../../../core/enums/take-mode'
import { Icon, IconSize } from '../../../shared/enums/icon'
import { PlayoutContentType } from '../../../core/enums/playout-content-type'

@Component({
  selector: 'alba-on-air-details-panel',
  templateUrl: './on-air-details-panel.component.html',
  styleUrls: ['./on-air-details-panel.component.scss'],
})
export class OnAirDetailsPanelComponent implements OnChanges, OnInit, OnDestroy {
  @Input()
  public rundown: Rundown

  public onAirSegment?: Segment
  public onAirPart?: Part
  public endWords?: string
  public remainingDurationInMsForOnAirPart?: number
  public remainingDurationInMsForOnAirSegment?: number
  public durationInMsSpentInOnAirSegment?: number
  public remainingDurationInMsForActiveMedia?: number
  private rundownTimingContextSubscription?: Subscription
  private readonly logger: Logger

  protected readonly TakeMode = TakeMode
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  public elementRef: ElementRef

  constructor(
    elementRef: ElementRef,
    private readonly partEntityService: PartEntityService,
    private readonly rundownTimingContextStateService: RundownTimingContextStateService,
    logger: Logger
  ) {
    this.elementRef = elementRef
    this.logger = logger.tag('RundownSubheaderComponent')
  }

  public ngOnInit(): void {
    this.rundownTimingContextStateService
      .subscribeToRundownTimingContext(this.rundown.id)
      .then(rundownTimingContextObservable => rundownTimingContextObservable.subscribe(this.onRundownTimingContextChanged.bind(this)))
      .then(rundownTimingContextSubscription => (this.rundownTimingContextSubscription = rundownTimingContextSubscription))
      .catch(error => this.logger.data(error).error('Failed subscribing to rundown timing context changes.'))
  }

  private onRundownTimingContextChanged(rundownTimingContext: RundownTimingContext): void {
    this.updateOnAirPartTiming(rundownTimingContext)
    this.updateOnAirSegmentTiming(rundownTimingContext)
    this.updateRemainingMediaDuration(rundownTimingContext)
  }

  private updateOnAirPartTiming(rundownTimingContext: RundownTimingContext): void {
    if (this.onAirPart && this.doesPartContainVideoClipOrVoiceOver(this.onAirPart)) {
      this.remainingDurationInMsForOnAirPart = rundownTimingContext.playedDurationInMsForOnAirPart - this.partEntityService.getExpectedDuration(this.onAirPart)
      return
    }
    this.remainingDurationInMsForOnAirPart = undefined
  }

  private doesPartContainVideoClipOrVoiceOver(part: Part): boolean {
    const supportedPlayoutContentTypes: PlayoutContentType[] = [PlayoutContentType.VIDEO_CLIP, PlayoutContentType.VOICE_OVER]
    return part.pieces.some(piece => {
      const tv2PieceMetadata: PieceMetadata | undefined = piece.metadata as PieceMetadata | undefined
      const playoutContentType: PlayoutContentType | undefined = tv2PieceMetadata?.playoutContent.type
      return playoutContentType !== undefined && supportedPlayoutContentTypes.includes(playoutContentType)
    })
  }

  private updateOnAirSegmentTiming(rundownTimingContext: RundownTimingContext): void {
    this.durationInMsSpentInOnAirSegment = this.onAirSegment?.executedAtEpochTime ? rundownTimingContext.durationInMsSpentInOnAirSegment : undefined

    if (this.onAirSegment && !this.onAirSegment.isUntimed) {
      const expectedDurationInMsForOnAirSegment: number = rundownTimingContext.expectedDurationsInMsForSegments[this.onAirSegment.id] ?? 0
      this.remainingDurationInMsForOnAirSegment = rundownTimingContext.playedDurationInMsForOnAirSegment - expectedDurationInMsForOnAirSegment
      return
    }
    this.remainingDurationInMsForOnAirSegment = undefined
  }

  private updateRemainingMediaDuration(rundownTimingContext: RundownTimingContext): void {
    this.remainingDurationInMsForActiveMedia = rundownTimingContext.remainingDurationInMsForActiveMedia
    if (this.remainingDurationInMsForActiveMedia && this.remainingDurationInMsForActiveMedia > 0) {
      // Due to over Timer.pipe we need to negate the value to display the correct value
      this.remainingDurationInMsForActiveMedia = this.remainingDurationInMsForActiveMedia * -1
    }
  }

  public ngOnDestroy(): void {
    this.rundownTimingContextSubscription?.unsubscribe()
  }

  public ngOnChanges(changes: SimpleChanges): void {
    const rundownChange: SimpleChange | undefined = changes['rundown']
    if (rundownChange) {
      this.setEndWords()
    }

    if (rundownChange && rundownChange.currentValue.segments !== rundownChange.previousValue?.segments) {
      this.onAirSegment = this.rundown.segments.find(segment => segment.isOnAir)
      this.onAirPart = this.onAirSegment?.parts.find(part => part.isOnAir)
    }
  }

  private setEndWords(): void {
    this.endWords = this.rundown.segments
      .find(segment => segment.isOnAir)
      ?.parts.find(part => part.isOnAir && this.doesPartContainVideoClipPiece(part))
      ?.pieces.find(piece => this.isManusPiece(piece))?.name
  }

  private doesPartContainVideoClipPiece(part: Part): boolean {
    return part.pieces.some(piece => this.isVideoClipPiece(piece))
  }

  private isVideoClipPiece(piece: Piece): boolean {
    const pieceMetadata: PieceMetadata | undefined = piece.metadata as PieceMetadata | undefined
    return pieceMetadata?.playoutContent.type === PlayoutContentType.VIDEO_CLIP
  }

  private isManusPiece(piece: Piece): boolean {
    const pieceMetadata: PieceMetadata | undefined = piece.metadata as PieceMetadata | undefined
    return pieceMetadata?.playoutContent.type === PlayoutContentType.MANUS
  }
}
