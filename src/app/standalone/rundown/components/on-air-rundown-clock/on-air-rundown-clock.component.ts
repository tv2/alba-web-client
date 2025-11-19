import { Component, Input, OnInit } from '@angular/core'
import { RundownTimingContextStateService } from '../../../../core/services/rundown-timing-context-state.service'
import { Rundown } from '../../../../core/models/rundown'
import { SystemInformationService } from '../../../../shared/services/system-information.service'
import { RundownTimingContext } from '../../../../core/models/rundown-timing-context'
import { Part } from '../../../../core/models/part'
import { PartEntityService } from '../../../../core/services/models/part-entity.service'
import { Piece, PieceMetadata } from '../../../../core/models/piece'
import { PlayoutContentType } from '../../../../core/enums/playout-content-type'
import { Tv2AudioMode } from '../../../../core/enums/tv2-audio-mode'
import { Logger } from '../../../../core/abstractions/logger.service'
import { Segment } from '../../../../core/models/segment'
import { DatePipe } from '@angular/common'
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component'
import { TimerPipe } from '../../../../shared/pipes/timer/timer.pipe'
import { PlayoutContentColorClassPipe } from '../../../../shared/pipes/playout-content-color-class.pipe'

const NON_BREAKING_SPACE: string = '\u00a0'

// TODO: See if we can reduce duplication here and for on-air-details-panel.component.ts
@Component({
  selector: 'alba-on-air-rundown-clock',
  templateUrl: './on-air-rundown-clock.component.html',
  styleUrls: ['./on-air-rundown-clock.component.scss'],
  imports: [SpacerComponent, DatePipe, TimerPipe, PlayoutContentColorClassPipe],
})
export class OnAirRundownClockComponent implements OnInit {
  @Input()
  public onAirRundown: Rundown

  protected galleryName: string = ''

  protected localEpochTime: number = 0
  protected expectedEndEpochTime: number = 0
  protected remainingDurationInMsForRundown: number = 0
  protected remainingDurationInMsForOnAirSegment: number = 0
  protected remainingDurationInMsForOnAirPart: number = 0
  protected negatedRemainingDurationInMsForActiveMedia: number | undefined = undefined

  protected onAirPartName: string = ''
  protected onAirPartPlayoutContentType: PlayoutContentType = PlayoutContentType.UNKNOWN
  protected shouldShowPartCountdown: boolean = false
  protected isOnAirPartVoiceOver: boolean = false

  protected nextPartName: string = ''
  protected nextPartPlayoutContentType: PlayoutContentType = PlayoutContentType.UNKNOWN
  protected isNextPartVoiceOver: boolean = false

  protected onAirSegmentName: string = NON_BREAKING_SPACE

  private readonly logger: Logger

  constructor(
    private readonly systemInformationService: SystemInformationService,
    private readonly rundownTimingContextStateService: RundownTimingContextStateService,
    private readonly partEntityService: PartEntityService,
    logger: Logger
  ) {
    this.logger = logger.tag('OnAirRundownClockComponent')
  }

  public ngOnInit(): void {
    this.systemInformationService.getSystemInformation().subscribe(systemInformation => {
      this.galleryName = systemInformation.name
    })
    this.subscribeToRundownTimingContext()
  }

  private subscribeToRundownTimingContext(): void {
    this.rundownTimingContextStateService
      .subscribeToRundownTimingContext(this.onAirRundown.id)
      .then(rundownTimingContextObservable => rundownTimingContextObservable.subscribe(rundownTimingContext => this.updateTimings(rundownTimingContext)))
      .catch(error => this.logger.data(error).error(`Failed subscribing to the rundown timing context for the rundown with id '${this.onAirRundown.id}'.`))
  }

  private updateTimings(rundownTimingContext: RundownTimingContext): void {
    this.remainingDurationInMsForRundown = rundownTimingContext.currentEpochTime + rundownTimingContext.remainingDurationInMsForRundown - rundownTimingContext.expectedEndEpochTimeForRundown
    this.localEpochTime = rundownTimingContext.currentEpochTime
    this.expectedEndEpochTime = rundownTimingContext.expectedEndEpochTimeForRundown

    this.updateNegatedRemainingDurationForActiveMediaInMs(rundownTimingContext)
    this.updateOnAirSegmentAndPartInformation(rundownTimingContext)
    this.updateNextPartInformation()
  }

  private updateOnAirSegmentAndPartInformation(rundownTimingContext: RundownTimingContext): void {
    const onAirSegment: Segment | undefined = this.onAirRundown.segments.find(segment => segment.id === rundownTimingContext.onAirSegmentId)
    const onAirPart: Part | undefined = onAirSegment?.parts.find(part => part.isOnAir)

    this.onAirSegmentName = onAirSegment?.name ?? NON_BREAKING_SPACE

    if (!onAirPart) {
      this.onAirPartName = ''
      this.onAirPartPlayoutContentType = PlayoutContentType.UNKNOWN
      this.isOnAirPartVoiceOver = false
      this.shouldShowPartCountdown = false
      this.remainingDurationInMsForOnAirPart = 0

      this.remainingDurationInMsForOnAirSegment = 0
      return
    }

    this.onAirPartName = onAirPart.name
    this.onAirPartPlayoutContentType = this.getPlayoutContentTypeForPart(onAirPart)
    this.isOnAirPartVoiceOver = this.hasPartVoiceOverAudio(onAirPart)
    this.shouldShowPartCountdown = onAirPart.pieces.some(
      piece => piece.metadata !== undefined && [PlayoutContentType.VIDEO_CLIP, PlayoutContentType.VOICE_OVER].includes(piece.metadata.playoutContent.type)
    )
    this.remainingDurationInMsForOnAirPart = rundownTimingContext.playedDurationInMsForOnAirPart - this.partEntityService.getExpectedDuration(onAirPart)

    const expectedDurationInMsForOnAirSegment: number = rundownTimingContext.expectedDurationsInMsForSegments[onAirPart.segmentId] ?? 0
    this.remainingDurationInMsForOnAirSegment = rundownTimingContext.playedDurationInMsForOnAirSegment - expectedDurationInMsForOnAirSegment
  }

  private updateNextPartInformation(): void {
    const nextPart: Part | undefined = this.onAirRundown.segments.find(segment => segment.isNext)?.parts.find(part => part.isNext)

    if (!nextPart) {
      this.nextPartName = ''
      this.nextPartPlayoutContentType = PlayoutContentType.UNKNOWN
      this.isNextPartVoiceOver = false
      return
    }

    this.nextPartName = nextPart.name
    this.nextPartPlayoutContentType = this.getPlayoutContentTypeForPart(nextPart)
    this.isNextPartVoiceOver = this.hasPartVoiceOverAudio(nextPart)
  }

  private updateNegatedRemainingDurationForActiveMediaInMs(rundownTimingContext: RundownTimingContext): void {
    const remainingDurationInMsForActiveMedia: number | undefined = rundownTimingContext.remainingDurationInMsForActiveMedia
    this.negatedRemainingDurationInMsForActiveMedia = remainingDurationInMsForActiveMedia !== undefined ? -remainingDurationInMsForActiveMedia : undefined
  }

  private getPlayoutContentTypeForPart(part: Part): PlayoutContentType {
    const primaryPiece: Piece | undefined = part.pieces.find(piece => this.isPrimaryPiece(piece))
    if (primaryPiece) {
      return this.getPiecePlayoutContentType(primaryPiece)
    }
    return PlayoutContentType.UNKNOWN
  }

  private isPrimaryPiece(piece: Piece): boolean {
    const playoutContentType: PlayoutContentType | undefined = this.getPiecePlayoutContentType(piece)
    return playoutContentType && playoutContentType !== PlayoutContentType.UNKNOWN
  }

  private getPiecePlayoutContentType(piece: Piece | undefined): PlayoutContentType {
    const pieceMetadata: PieceMetadata = piece?.metadata as PieceMetadata
    return pieceMetadata.playoutContent.type
  }

  private hasPartVoiceOverAudio(part: Part): boolean {
    const primaryPiece: Piece | undefined = part.pieces.find(piece => this.isPrimaryPiece(piece))
    if (!primaryPiece) {
      return false
    }
    return (primaryPiece.metadata as PieceMetadata).audioMode === Tv2AudioMode.VOICE_OVER
  }
}
