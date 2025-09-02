import { Segment } from '../../core/models/segment'
import { Part } from '../../core/models/part'
import { Piece } from '../../core/models/piece'
import { PieceLifespan } from '../../core/models/piece-lifespan'
import { Injectable } from '@angular/core'

@Injectable()
export class SpanningUntilSegmentEndAugmenter {
  public augmentSegmentWithSpanningPieces(segment: Segment): Segment {
    return {
      ...segment,
      parts: this.augmentParts(segment.parts),
    }
  }

  private augmentParts(parts: readonly Part[]): Part[] {
    return parts.reduce((augmentedParts: Part[], part: Part, index: number) => {
      const previousPart: Part | undefined = augmentedParts[index - 1]
      if (!previousPart) {
        return augmentedParts.concat(part)
      }
      const spanningPiecesFromPreviousPart: Piece[] = previousPart.pieces.filter(piece => piece.lifespan === PieceLifespan.SPANNING_UNTIL_SEGMENT_END && piece.takenOffAirTimestamp === 0)
      const spanningPieceFromPreviousPartByLayer: Record<string, Piece> = spanningPiecesFromPreviousPart.reduce((piecesByLayer: Record<string, Piece>, piece) => {
        const oldPiece: Piece | undefined = piecesByLayer[piece.layer]
        if (oldPiece && oldPiece.start > piece.start) {
          return piecesByLayer
        }
        return { ...piecesByLayer, [piece.layer]: piece }
      }, {})

      const augmentedSpanningPieces: Piece[] = Object.values(spanningPieceFromPreviousPartByLayer)
        .filter(pieceOnLayer => part.pieces.every(piece => !(piece.lifespan === PieceLifespan.SPANNING_UNTIL_SEGMENT_END && piece.layer === pieceOnLayer.layer)))
        .map(pieceOnLayer => ({ ...pieceOnLayer, start: 0, isSpanningSegment: true }))

      return augmentedParts.concat({
        ...part,
        pieces: part.pieces.concat(augmentedSpanningPieces),
      })
    }, [])
  }
}
