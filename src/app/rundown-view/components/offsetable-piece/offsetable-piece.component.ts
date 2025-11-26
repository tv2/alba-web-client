import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, HostBinding, Input, OnChanges, OnDestroy, SimpleChange, SimpleChanges, ViewChild } from '@angular/core'
import { Subscription } from 'rxjs'
import { Tv2AudioMode } from '../../../core/enums/tv2-audio-mode'
import { Piece, PieceMetadata } from '../../../core/models/piece'
import { TooltipMetadata, TooltipDirective } from '../../../shared/directives/tooltip.directive'
import { Media } from '../../../shared/services/media'
import { MediaStateService } from '../../../shared/services/media-state.service'
import { PieceEntityService } from '../../../core/services/models/piece-entity.service'
import { NgClass } from '@angular/common'
import { PieceTooltipComponent } from '../rundown-tooltips/piece-tooltip/piece-tooltip.component'

const LABEL_TEXT_INSET_IN_PIXELS: number = 14
type AugmentedPiece = Piece & {
  isSpanningSegment?: boolean
}

@Component({
  selector: 'alba-offsetable-piece',
  templateUrl: './offsetable-piece.component.html',
  styleUrls: ['./offsetable-piece.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TooltipDirective, NgClass, PieceTooltipComponent],
})
export class OffsetablePieceComponent implements OnChanges, OnDestroy {
  @Input()
  public piece: AugmentedPiece

  @Input()
  public pixelsPerSecond: number

  @Input()
  public partDuration: number

  @Input()
  public playedDurationForPartInMs: number = 0

  @Input()
  public prePlayheadDurationInMs: number

  @Input()
  public postPlayheadDurationInMs: number

  @Input()
  public isParentPartOnAir: boolean = false

  @ViewChild('labelTextElement')
  public labelTextElement: ElementRef<HTMLSpanElement>

  public media?: Media

  public positionInVideoInMs: number = 0

  private mediaSubscription?: Subscription

  constructor(
    private readonly pieceEntityService: PieceEntityService,
    private readonly mediaStateService: MediaStateService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  public ngOnChanges(changes: SimpleChanges): void {
    const pieceChange: SimpleChange | undefined = changes['piece']
    if (pieceChange) {
      this.updatePiecesFromPartChange(pieceChange)
    }
  }

  public updatePositionInVideo(tooltipMetadata: TooltipMetadata): void {
    const positionInVideoInPercent: number = tooltipMetadata.horizontalOffsetInPixels / this.widthInPixels
    const videoDurationWithoutPlayedDurationInMs: number = Math.max(this.partDuration - this.playedDurationForPartInMs, 0)
    this.positionInVideoInMs = Math.round(this.playedDurationForPartInMs + videoDurationWithoutPlayedDurationInMs * positionInVideoInPercent)
  }

  private updatePiecesFromPartChange(pieceChange: SimpleChange): void {
    const previousMediaSourceName: string | undefined = pieceChange.previousValue ? this.getPieceMediaSourceName(pieceChange.previousValue) : undefined
    if (previousMediaSourceName === this.getPieceMediaSourceName(pieceChange.currentValue)) {
      return
    }
    this.updatePieceMedia()
  }

  public updatePieceMedia(): void {
    this.mediaSubscription?.unsubscribe()
    this.mediaSubscription = undefined
    this.changeDetectorRef.markForCheck()
    if (!this.doesPieceContainMedia()) {
      return
    }
    const mediaSourceName: string = this.getPieceMediaSourceName(this.piece)
    if (!mediaSourceName) {
      return
    }
    this.mediaSubscription = this.mediaStateService.subscribeToMedia(mediaSourceName).subscribe(this.updateMediaAvailabilityStatus.bind(this))
  }

  private doesPieceContainMedia(): boolean {
    return !!(this.piece.metadata as PieceMetadata).sourceName
  }

  @HostBinding('style.left.px')
  public get leftInPixels(): number {
    const offsetInMs: number = this.piece.start - Math.max(0, this.playedDurationForPartInMs - this.prePlayheadDurationInMs)
    const displayOffsetInMs: number = Math.max(0, offsetInMs)
    return (displayOffsetInMs * this.pixelsPerSecond) / 1000
  }

  public get widthInPixels(): number {
    const displayDurationInMs: number = this.getDisplayDurationInMs()
    return Math.floor((this.pixelsPerSecond * displayDurationInMs) / 1000)
  }

  private getDisplayDurationInMs(): number {
    const durationInMs: number = this.pieceEntityService.getDuration(this.piece) || this.getDurationForPieceWithNoEnding()
    const playedDurationForPieceInMs: number = Math.max(0, this.playedDurationForPartInMs - this.piece.start - this.prePlayheadDurationInMs)
    return Math.max(0, durationInMs - playedDurationForPieceInMs)
  }

  private getDurationForPieceWithNoEnding(): number {
    const availablePieceDurationInPartInMs: number = this.partDuration - this.piece.start
    const minimumDisplayDurationInMs: number = this.prePlayheadDurationInMs + this.postPlayheadDurationInMs
    return availablePieceDurationInPartInMs + minimumDisplayDurationInMs
  }

  public get labelOffsetInPixels(): number {
    const playedDurationForPieceInMs: number = Math.max(0, this.playedDurationForPartInMs - this.piece.start)
    const displayOffsetInMs: number = Math.min(playedDurationForPieceInMs, this.prePlayheadDurationInMs)
    const displayOffsetWithLabelTextOffsetInMs: number = displayOffsetInMs - this.getDurationInMsSpendAfterLabelTextEnds()
    return (displayOffsetWithLabelTextOffsetInMs * this.pixelsPerSecond) / 1000
  }

  public getDurationInMsSpendAfterLabelTextEnds(): number {
    const pieceDuration: number = this.pieceEntityService.getDuration(this.piece)
    if (!pieceDuration) {
      return 0
    }

    const labelTextWidthInPixels: number = this.labelTextElement?.nativeElement.offsetWidth
    if (!labelTextWidthInPixels) {
      return 0
    }

    const labelTextDurationInMs: number = ((labelTextWidthInPixels + LABEL_TEXT_INSET_IN_PIXELS) * 1000) / this.pixelsPerSecond
    const playedDurationForPieceInMs: number = Math.max(0, this.playedDurationForPartInMs - this.piece.start)
    if (labelTextDurationInMs > pieceDuration) {
      return -Math.min(0, pieceDuration - playedDurationForPieceInMs)
    }
    return Math.max(0, playedDurationForPieceInMs + labelTextDurationInMs - pieceDuration)
  }

  public get pieceTypeModifierClass(): string {
    const pieceMetadata: PieceMetadata = this.piece.metadata as PieceMetadata
    return [pieceMetadata.playoutContent.type.toLowerCase().replace(/_/g, '-'), (pieceMetadata.audioMode ?? Tv2AudioMode.FULL).toLowerCase().replace('_', '-')].join(' ')
  }

  public isMediaUnavailable(): boolean {
    return !!this.mediaSubscription && !this.media
  }

  public getPieceMediaSourceName(piece: Piece): string {
    return (piece.metadata as PieceMetadata).sourceName ?? ''
  }

  private updateMediaAvailabilityStatus(media: Media | undefined): void {
    const pieceMetadata: PieceMetadata = this.piece.metadata as PieceMetadata
    if (!pieceMetadata.sourceName) {
      return
    }
    this.media = media
    this.changeDetectorRef.markForCheck()
  }

  public ngOnDestroy(): void {
    this.mediaSubscription?.unsubscribe()
  }
}
