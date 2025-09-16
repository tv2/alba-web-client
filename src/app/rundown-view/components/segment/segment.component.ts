import { ChangeDetectionStrategy, Component, HostBinding, Input, OnChanges, SimpleChange, SimpleChanges } from '@angular/core'
import { Segment } from '../../../core/models/segment'
import { Part } from '../../../core/models/part'
import { Tv2OutputLayerService } from '../../../shared/services/tv2-output-layer.service'
import { Tv2OutputLayer } from '../../../core/models/tv2-output-layer'
import { Icon, IconSize } from '../../../shared/enums/icon'
import { PlayoutContentType } from '../../../core/enums/playout-content-type'
import { Piece, PieceMetadata } from '../../../core/models/piece'
import { CdkContextMenuTrigger } from '@angular/cdk/menu'

import { CountdownLabelComponent } from '../countdown-label/countdown-label.component'
import { AttentionBannerComponent } from '../attention-banner/attention-banner.component'
import { IconButtonComponent } from '../../../shared/components/icon-button/icon-button.component'
import { ScrollableTimelineComponent } from '../scrollable-timeline/scrollable-timeline.component'
import { FollowPlayheadTimelineComponent } from '../follow-playhead-timeline/follow-playhead-timeline.component'
import { SegmentContextMenuComponent } from '../segment-context-menu/segment-context-menu.component'
import { TimerPipe } from '../../../shared/pipes/timer/timer.pipe'

const MINIMUM_PIXELS_PER_SECOND: number = 20
const PIXELS_PER_SECOND_STEP_FACTOR: number = 1.5
const INITIAL_PIXELS_PER_SECOND: number = MINIMUM_PIXELS_PER_SECOND * Math.pow(PIXELS_PER_SECOND_STEP_FACTOR, 3)

@Component({
  selector: 'alba-segment',
  templateUrl: './segment.component.html',
  styleUrls: ['./segment.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CdkContextMenuTrigger,
    CountdownLabelComponent,
    AttentionBannerComponent,
    IconButtonComponent,
    ScrollableTimelineComponent,
    FollowPlayheadTimelineComponent,
    SegmentContextMenuComponent,
    TimerPipe,
  ],
})
export class SegmentComponent implements OnChanges {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  @Input()
  public segment: Segment

  @Input()
  public isRundownActiveOrRehearsal: boolean

  @Input()
  public isAutoNextStarted: boolean

  @Input()
  public remainingDurationInMsForOnAirPart?: number

  @Input()
  public durationInMsUntilSegmentIsPutOnAir?: number

  @Input()
  public currentEpochTime: number

  public hasRemotePiece: boolean = false

  public outputLayers: Tv2OutputLayer[] = []

  public expectedDurationInMs: number = 0
  public roundedDurationInMsUntilSegmentIsPutOnAir?: number

  public pixelsPerSecond: number = INITIAL_PIXELS_PER_SECOND
  public isAtMinimumZoomLevel(): boolean {
    return this.pixelsPerSecond <= MINIMUM_PIXELS_PER_SECOND
  }

  constructor(private readonly outputLayerService: Tv2OutputLayerService) {}

  @HostBinding('style.background-color')
  public background: string

  private getUsedOutputLayersInOrder(): Tv2OutputLayer[] {
    const outputLayersInOrder: Tv2OutputLayer[] = this.outputLayerService.getOutputLayersInOrder()
    const usedOutputLayers: Set<Tv2OutputLayer> = this.outputLayerService.getOutputLayersForParts(this.segment.parts)
    return outputLayersInOrder.filter(layer => usedOutputLayers.has(layer))
  }

  public ngOnChanges(changes: SimpleChanges): void {
    this.outputLayers = this.getUsedOutputLayersInOrder()

    const segmentChange: SimpleChange | undefined = changes['segment']
    if (segmentChange && segmentChange.previousValue?.parts !== segmentChange.currentValue?.parts) {
      this.hasRemotePiece = this.segment.parts.some(part => this.hasPartRemotePiece(part))
      this.expectedDurationInMs =
        this.segment.expectedDurationInMs ?? this.segment.parts.reduce((sumOfExpectedDurationsInMsForParts, part) => sumOfExpectedDurationsInMsForParts + (part.expectedDuration ?? 0), 0)
    }

    if ('durationInMsUntilSegmentIsPutOnAir' in changes) {
      this.roundedDurationInMsUntilSegmentIsPutOnAir = this.durationInMsUntilSegmentIsPutOnAir !== undefined ? 1000 * Math.ceil(this.durationInMsUntilSegmentIsPutOnAir / 1000) : undefined
    }
  }

  private hasPartRemotePiece(part: Part): boolean {
    const pieces: Piece[] = part.pieces
    return pieces.some(piece => (piece.metadata as PieceMetadata).playoutContent.type === PlayoutContentType.REMOTE)
  }

  public zoomIn(): void {
    this.pixelsPerSecond = Math.max(MINIMUM_PIXELS_PER_SECOND, this.pixelsPerSecond / PIXELS_PER_SECOND_STEP_FACTOR)
  }

  public zoomOut(): void {
    this.pixelsPerSecond = this.pixelsPerSecond * PIXELS_PER_SECOND_STEP_FACTOR
  }

  public resetZoom(): void {
    this.pixelsPerSecond = INITIAL_PIXELS_PER_SECOND
  }
}
