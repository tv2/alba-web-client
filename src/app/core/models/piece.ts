import { PieceLifespan } from './piece-lifespan'

export interface Piece {
  readonly id: string
  readonly partId: string
  readonly rundownId: string
  readonly name: string
  readonly layer: string
  readonly start: number
  readonly duration?: number
  readonly executedAt: number
  readonly isPlanned: boolean
  readonly createdFromActionId?: string
  readonly lifespan: PieceLifespan
  readonly metadata?: unknown
}
