import { ChangeDetectionStrategy, Component, HostBinding, Input, OnChanges, SimpleChange, SimpleChanges } from '@angular/core'
import { PartEntityService } from '../../../core/services/models/part-entity.service'
import { Part } from '../../../core/models/part'
import { Tv2PieceGroupService } from '../../services/tv2-piece-group.service'
import { Piece } from '../../../core/models/piece'
import { Tv2OutputLayer } from '../../../core/models/tv2-output-layer'
import { TimeService } from '../../../core/abstractions/time-service'
import { TooltipDirective } from '../../../shared/directives/tooltip.directive';
import { CdkContextMenuTrigger } from '@angular/cdk/menu';
import { NgFor, NgIf } from '@angular/common';
import { OffsetablePieceComponent } from '../offsetable-piece/offsetable-piece.component';
import { TimelineFlagComponent } from '../timeline-flag/timeline-flag.component';
import { PartContextMenuComponent } from '../part-context-menu/part-context-menu.component';
import { InvalidPartTooltipComponent } from '../rundown-tooltips/invalid-part-tooltip/invalid-part-tooltip.component';

@Component({
    selector: 'alba-offsetable-part',
    templateUrl: './offsetable-part.component.html',
    styleUrls: ['./offsetable-part.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [
        TooltipDirective,
        CdkContextMenuTrigger,
        NgFor,
        OffsetablePieceComponent,
        TimelineFlagComponent,
        NgIf,
        PartContextMenuComponent,
        InvalidPartTooltipComponent,
    ],
})
export class OffsetablePartComponent implements OnChanges {
  @Input()
  public part: Part

  @Input()
  public outputLayers: Tv2OutputLayer[]

  @Input()
  public pixelsPerSecond: number

  @Input()
  public isAutoNextStarted: boolean

  @Input()
  public offsetDurationInMs: number

  @Input()
  public prePlayheadDurationInMs: number = 0

  @Input()
  public postPlayheadDurationInMs: number = 0

  @Input()
  public rundownId: string

  @Input()
  public isRundownActiveOrRehearsal: boolean

  public piecesGroupedByOutputLayer: Record<Tv2OutputLayer, Piece[]> = {} as Record<Tv2OutputLayer, Piece[]>
  public readonly autoLabel: string = $localize`global.auto.label`
  public readonly nextLabel: string = $localize`global.next.label`

  constructor(
    private readonly partEntityService: PartEntityService,
    private readonly pieceGroupService: Tv2PieceGroupService,
    private readonly timeService: TimeService
  ) {}

  @HostBinding('style.width.px')
  public get displayDurationInPixels(): number {
    return (this.pixelsPerSecond * this.getDisplayDurationInMs()) / 1000
  }

  public getDisplayDurationInMs(): number {
    const visibleDurationInMs: number = Math.max(0, this.partDurationInMs() - Math.max(0, this.offsetDurationInMs))
    if (this.part.autoNext) {
      return visibleDurationInMs
    }
    return Math.max(visibleDurationInMs, this.prePlayheadDurationInMs + this.postPlayheadDurationInMs)
  }

  public get playedDurationInMs(): number {
    if (!this.part.isOnAir) {
      return 0
    }
    return this.timeService.getTime() - this.part.executedAt
  }

  public partDurationInMs(): number {
    return this.partEntityService.getDuration(this.part, this.timeService.getTime())
  }

  public ngOnChanges(changes: SimpleChanges): void {
    const partChange: SimpleChange | undefined = changes['part']
    if (partChange) {
      if (partChange.previousValue?.pieces === partChange.currentValue?.pieces) {
        return
      }
      const piecesGroupedByOutputLayer: Record<Tv2OutputLayer, Piece[]> = this.pieceGroupService.groupByOutputLayer(this.part.pieces)

      const outputLayerPieceEntries: [string, Piece[]][] = Object.entries(piecesGroupedByOutputLayer).reduce(
        (reducedPieces, [outputLayer, pieces]) => {
          return [...reducedPieces, [outputLayer, this.pieceGroupService.mergePiecesByStartOffset(pieces)]]
        },
        [] as [string, Piece[]][]
      )

      this.piecesGroupedByOutputLayer = Object.fromEntries(outputLayerPieceEntries) as Record<Tv2OutputLayer, Piece[]>
    }
  }

  public trackPiece(_: number, piece: Piece): string {
    return piece.id
  }
}
