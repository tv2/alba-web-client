import { Component, Input, OnChanges, SimpleChange, SimpleChanges } from '@angular/core'
import { Piece, PieceMetadata } from 'src/app/core/models/piece'
import { TooltipContentField } from '../../../../shared/abstractions/tooltip-content-field'
import { Tv2PieceTooltipContentFieldService } from '../../../services/tv2-piece-tooltip-content-field.service'
import { Media } from '../../../../shared/services/media'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { PlayoutContentType } from '../../../../core/enums/playout-content-type'
import { NgIf, NgFor } from '@angular/common';
import { VideoHoverScrubComponent } from '../../../../shared/components/video-hover-scrub/video-hover-scrub.component';
import { AttentionBannerComponent } from '../../attention-banner/attention-banner.component';

@Component({
    selector: 'alba-piece-tooltip',
    templateUrl: './piece-tooltip.component.html',
    styleUrls: ['./piece-tooltip.component.scss'],
    standalone: true,
    imports: [
        NgIf,
        VideoHoverScrubComponent,
        AttentionBannerComponent,
        NgFor,
    ],
})
export class PieceTooltipComponent implements OnChanges {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  @Input() public piece: Piece
  @Input() public media?: Media
  @Input() public durationInMs: number
  @Input() public positionInVideoInMs: number = 0

  public tooltipContentFields: TooltipContentField[]
  public shouldShowHoverScrub: boolean = false

  constructor(private readonly tv2PieceTooltipContentFieldService: Tv2PieceTooltipContentFieldService) {}

  public ngOnChanges(changes: SimpleChanges): void {
    const pieceChange: SimpleChange | undefined = changes['piece']
    const mediaChange: SimpleChange | undefined = changes['media']
    if (pieceChange || mediaChange) {
      this.updateTooltipContent()
      this.updateShouldShowHoverScrub()
    }
  }

  public updateTooltipContent(): void {
    this.tooltipContentFields = this.tv2PieceTooltipContentFieldService.getTooltipContentForPiece(this.piece, this.media, this.durationInMs)
  }

  public updateShouldShowHoverScrub(): void {
    const pieceMetadata: PieceMetadata = this.piece.metadata as PieceMetadata
    this.shouldShowHoverScrub = this.hasPieceMedia() && [PlayoutContentType.VIDEO_CLIP, PlayoutContentType.JINGLE].includes(pieceMetadata.playoutContent.type)
  }

  public hasPieceMedia(): boolean {
    const pieceMetadata: PieceMetadata = this.piece.metadata as PieceMetadata
    return pieceMetadata.sourceName !== undefined
  }

  public getPieceColorClass(): string {
    const pieceMetadata: PieceMetadata = this.piece.metadata as PieceMetadata
    return pieceMetadata.playoutContent.type.toLocaleLowerCase().replace('_', '-') + '-color'
  }
}
