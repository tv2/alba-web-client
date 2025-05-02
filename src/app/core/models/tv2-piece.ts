import { Piece } from './piece'
import { Tv2OutputLayer } from './tv2-output-layer'
import { Tv2AudioMode } from '../enums/tv2-audio-mode'
import { PlayoutContentType } from '../enums/playout-content-type'

export interface Tv2Piece extends Piece {
  readonly metadata: Tv2PieceMetadata
}

export interface Tv2PieceMetadata {
  readonly playoutContent: {
    type: PlayoutContentType
  }
  readonly outputLayer?: Tv2OutputLayer
  readonly audioMode?: Tv2AudioMode
  readonly sourceName?: string
  readonly graphicsTemplateName?: string
}
