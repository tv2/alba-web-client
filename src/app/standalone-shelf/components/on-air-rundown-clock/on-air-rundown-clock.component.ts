import { Component, Input, OnInit } from '@angular/core'
import { RundownTimingContextStateService } from '../../../core/services/rundown-timing-context-state.service'
import { Rundown } from '../../../core/models/rundown'
import { SystemInformationService } from '../../../shared/services/system-information.service'
import { RundownTimingContext } from '../../../core/models/rundown-timing-context'
import { Segment } from '../../../core/models/segment'
import { Part } from '../../../core/models/part'
import { PartEntityService } from '../../../core/services/models/part-entity.service'
import { Piece } from '../../../core/models/piece'
import { Tv2Piece } from '../../../core/models/tv2-piece'
import { PlayoutContentType } from '../../../core/enums/playout-content-type'

// TODO: See if we can reduce duplication here and for on-air-details-panel.component.ts
@Component({
  selector: 'alba-on-air-rundown-clock',
  templateUrl: './on-air-rundown-clock.component.html',
  styleUrls: ['./on-air-rundown-clock.component.scss'],
})
export class OnAirRundownClockComponent implements OnInit {
  @Input()
  public onAirRundown: Rundown

  protected galleryName: string = ''
  protected onAirPartName: string = ''
  protected onAirPartPlayoutContentType: PlayoutContentType = PlayoutContentType.UNKNOWN
  protected nextPartName: string = ''
  protected nextPartPlayoutContentType: PlayoutContentType = PlayoutContentType.UNKNOWN
  protected onAirSegment?: Segment
  protected localEpochTime: number = 0
  protected expectedEndEpochTime: number = 0
  protected remainingDurationInMsForRundown: number = 0
  protected remainingDurationInMsForOnAirSegment: number = 0
  protected remainingDurationInMsForOnAirPart: number = 0

  constructor(
    private readonly systemInformationService: SystemInformationService,
    private readonly rundownTimingContextStateService: RundownTimingContextStateService,
    private readonly partEntityService: PartEntityService
  ) {}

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
      .catch(error => console.log(error))
  }

  private updateTimings(rundownTimingContext: RundownTimingContext): void {
    this.remainingDurationInMsForRundown = rundownTimingContext.currentEpochTime + rundownTimingContext.remainingDurationInMsForRundown - rundownTimingContext.expectedEndEpochTimeForRundown
    this.localEpochTime = rundownTimingContext.currentEpochTime
    this.expectedEndEpochTime = rundownTimingContext.expectedEndEpochTimeForRundown
    this.onAirSegment = this.onAirRundown.segments.find(segment => segment.id === rundownTimingContext.onAirSegmentId)
    const onAirPart: Part | undefined = this.onAirSegment?.parts.find(part => part.isOnAir)
    const firstOnAirPiece: Piece | undefined = onAirPart?.pieces[0]

    if (this.onAirSegment && onAirPart && firstOnAirPiece) {
      this.onAirPartName = firstOnAirPiece.name
      this.onAirPartPlayoutContentType = this.getPiecePlayoutContentType(firstOnAirPiece)
      const expectedDurationInMsForOnAirSegment: number = rundownTimingContext.expectedDurationsInMsForSegments[this.onAirSegment.id] ?? 0
      this.remainingDurationInMsForOnAirSegment = rundownTimingContext.playedDurationInMsForOnAirSegment - expectedDurationInMsForOnAirSegment
      const expectedDurationInMsForOnAirPart: number = this.partEntityService.getExpectedDuration(onAirPart)
      this.remainingDurationInMsForOnAirPart = rundownTimingContext.playedDurationInMsForOnAirPart - expectedDurationInMsForOnAirPart
    } else {
      this.onAirPartName = ''
      this.onAirPartPlayoutContentType = PlayoutContentType.UNKNOWN
      this.remainingDurationInMsForOnAirSegment = 0
      this.remainingDurationInMsForOnAirPart = 0
    }

    const firstNextPiece: Piece | undefined = this.onAirRundown.segments.find(segment => segment.isNext)?.parts.find(part => part.isNext)?.pieces[0] // TODO: Video clips do not have the first piece this way...
    this.nextPartName = firstNextPiece?.name ?? ''
    this.nextPartPlayoutContentType = firstNextPiece ? this.getPiecePlayoutContentType(firstNextPiece) : PlayoutContentType.UNKNOWN
  }

  private getPiecePlayoutContentType(piece: Piece | undefined): PlayoutContentType {
    return (piece as unknown as Tv2Piece)?.metadata.playoutContent.type
  }
}
