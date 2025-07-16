import { Injectable } from '@angular/core'
import { Tv2OutputLayer } from '../../core/models/tv2-output-layer'

import { Piece, PieceMetadata } from '../../core/models/piece'

@Injectable()
export class Tv2PieceGroupService {
  public groupByOutputLayer(pieces: Piece[]): Record<Tv2OutputLayer, Piece[]> {
    return pieces.reduce(
      (outputLayerGroups: Record<Tv2OutputLayer, Piece[]>, piece: Piece) => {
        const outputLayer: Tv2OutputLayer | undefined = (piece.metadata as PieceMetadata).outputLayer
        if (!outputLayer) {
          return outputLayerGroups
        }
        if (!(outputLayer in outputLayerGroups)) {
          outputLayerGroups[outputLayer] = []
        }
        outputLayerGroups[outputLayer].push(piece)
        return outputLayerGroups
      },
      {} as Record<Tv2OutputLayer, Piece[]>
    )
  }

  public mergePiecesByStartOffset(pieces: Piece[]): Piece[] {
    const piecesGroupedByStartOffset: Record<number, Piece[]> = this.groupPiecesByStartOffset(pieces)
    return this.combinePiecesByStartOffset(piecesGroupedByStartOffset)
  }

  private groupPiecesByStartOffset(pieces: Piece[]): Record<number, Piece[]> {
    return pieces.reduce(
      (startTimes, piece) => {
        const piecesAtStartTime: Piece[] = startTimes[piece.start] ?? []
        return {
          ...startTimes,
          [piece.start]: [...piecesAtStartTime, piece],
        }
      },
      {} as Record<number, Piece[]>
    )
  }

  private combinePiecesByStartOffset(piecesGroupedByStartOffset: Record<number, Piece[]>): Piece[] {
    return Object.values(piecesGroupedByStartOffset).reduce((reducedPieces, pieces) => {
      const sortedPieces: Piece[] = [...pieces].sort((pieceA, pieceB) => pieceB.start - pieceA.start)
      const basePiece: Piece = sortedPieces[0]
      return [
        ...reducedPieces,
        {
          ...basePiece,
          name: pieces.map(piece => piece.name).join(', '),
        },
      ]
    }, [])
  }
}
