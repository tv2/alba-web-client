import { ActionArgumentSchemaType, PartAction, PieceAction, PlaceholderAction, SystemAction } from './action'
import { PlaceholderActionScope, PlaceholderActionType } from './action-type'
import { PlayoutContentType } from '../../core/enums/playout-content-type'

export type Tv2Action = Tv2SystemAction | Tv2PartAction | Tv2PieceAction | Tv2PlaceholderAction

export interface Tv2SystemAction extends SystemAction {
  metadata: {
    playoutContent: {
      type: PlayoutContentType
    }
  }
}

export interface Tv2PartAction extends PartAction {
  metadata: {
    playoutContent: {
      type: PlayoutContentType
    }
  }
}
export interface Tv2PieceAction extends PieceAction {
  metadata: {
    playoutContent: {
      type: PlayoutContentType
    }
  }
}

// export enum Tv2ActionContentType {
//   SYSTEM = 'SYSTEM',
//   CAMERA = 'CAMERA',
//   REMOTE = 'REMOTE',
//   VIDEO_CLIP = 'VIDEO_CLIP',
//   TRANSITION = 'TRANSITION',
//   GRAPHICS = 'GRAPHICS',
//   AUDIO = 'AUDIO',
//   SPLIT_SCREEN = 'SPLIT_SCREEN',
//   REPLAY = 'REPLAY',
//   ROBOT = 'ROBOT',
//   PLACEHOLDER = 'PLACEHOLDER',
//   UNKNOWN = 'UNKNOWN',
// }

export interface Tv2VideoClipAction extends Tv2PartAction {
  metadata: {
    playoutContent: {
      type: PlayoutContentType.VIDEO_CLIP
    }
    fileName: string
  }
}

export interface Tv2GraphicsAction extends Tv2PartAction {
  metadata: {
    playoutContent: {
      type: PlayoutContentType.GRAPHICS
    }
    sourceName?: string
  }
}

export interface Tv2InsertIntoSplitScreenAction extends Tv2PieceAction {
  metadata: {
    playoutContent: {
      type: PlayoutContentType.SPLIT_SCREEN
    }
    insertedContentType: PlayoutContentType
  }
}

export interface Tv2PlaceholderAction extends PlaceholderAction {
  metadata: {
    playoutContent: {
      type: PlayoutContentType
    }
  }
}

export interface Tv2ContentPlaceholderAction extends Tv2PlaceholderAction {
  type: PlaceholderActionType.CONTENT
  argument: {
    name: 'indexToSelect'
    description: string
    type: ActionArgumentSchemaType.NUMBER
  }
  metadata: {
    playoutContent: {
      type: PlayoutContentType.PLACEHOLDER
    }
    scope: PlaceholderActionScope.ON_AIR_SEGMENT
    allowedContentTypes: PlayoutContentType[]
  }
}
