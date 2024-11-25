import { Injectable } from '@angular/core'
import { Piece } from '../../models/piece'

@Injectable()
export class PieceEntityService {
  public setExecutedAt(piece: Piece, executedAt: number): Piece {
    return { ...piece, executedAt }
  }

  public resetPiece(piece: Piece): Piece {
    return {
      ...piece,
      executedAt: 0,
    }
  }

  public isOnAir(piece: Piece, timestamp: number): boolean {
    if (!piece.executedAt) {
      return false
    }
    const pieceDuration: number = piece.duration ? piece.duration : Infinity
    const pieceEndEpochTimestamp: number = piece.executedAt + pieceDuration
    return piece.executedAt <= timestamp && pieceEndEpochTimestamp >= timestamp
  }
}
