import { PieceLifespan } from './piece-lifespan'
import { PlayoutContentType } from '../enums/playout-content-type'
import { Tv2OutputLayer } from './tv2-output-layer'
import { Tv2AudioMode } from '../enums/tv2-audio-mode'

export interface Piece {
  readonly id: string
  readonly partId: string
  readonly rundownId: string
  readonly name: string
  readonly layer: string
  readonly start: number
  readonly duration?: number
  readonly executedAt: number
  readonly takenOffAirTimestamp: number
  readonly isPlanned: boolean
  readonly createdFromActionId?: string
  readonly lifespan: PieceLifespan
  readonly metadata?: PieceMetadata
}

export interface PieceMetadata {
  readonly playoutContent: {
    type: PlayoutContentType
  }
  readonly outputLayer?: Tv2OutputLayer
  readonly audioMode?: Tv2AudioMode
  readonly sourceName?: string
  readonly graphicsTemplateName?: string
}
