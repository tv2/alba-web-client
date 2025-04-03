import { ActionArgumentSchemaType, PartAction, PieceAction, PlaceholderAction, SystemAction } from './action'
import { PlaceholderActionScope, PlaceholderActionType } from './action-type'
import { Macro } from './macro'

export type Tv2Binding = Tv2ActionBinding | Tv2MacroBinding

export type Tv2Action = Tv2SystemAction | Tv2PartAction | Tv2PieceAction | Tv2PlaceholderAction

export enum Tv2BindingType {
  ACTION_BINDING = 'ACTION_BINDING',
  MACRO_BINDING = 'MACRO_BINDING',
}

export class Tv2ActionBinding {
  constructor(public binding: Tv2Action) {}
  bindingType: Tv2BindingType.ACTION_BINDING
}

export class Tv2MacroBinding {
  constructor(public binding: Tv2Macro) {}
  bindingType: Tv2BindingType.MACRO_BINDING
}

export interface Tv2Macro  extends Macro {
}

export interface Tv2SystemAction extends SystemAction {
  metadata: {
    contentType: Tv2ActionContentType
  }
}

export interface Tv2PartAction extends PartAction {
  metadata: {
    contentType: Tv2ActionContentType
  }
}
export interface Tv2PieceAction extends PieceAction {
  metadata: {
    contentType: Tv2ActionContentType
  }
}

export enum Tv2ActionContentType {
  SYSTEM = 'SYSTEM',
  CAMERA = 'CAMERA',
  REMOTE = 'REMOTE',
  VIDEO_CLIP = 'VIDEO_CLIP',
  TRANSITION = 'TRANSITION',
  GRAPHICS = 'GRAPHICS',
  AUDIO = 'AUDIO',
  SPLIT_SCREEN = 'SPLIT_SCREEN',
  REPLAY = 'REPLAY',
  ROBOT = 'ROBOT',
  PLACEHOLDER = 'PLACEHOLDER',
  UNKNOWN = 'UNKNOWN',
}

export interface Tv2VideoClipAction extends Tv2PartAction {
  metadata: {
    contentType: Tv2ActionContentType.VIDEO_CLIP
    fileName: string
  }
}

export interface Tv2GraphicsAction extends Tv2PartAction {
  metadata: {
    contentType: Tv2ActionContentType.GRAPHICS
    sourceName?: string
  }
}

export interface Tv2InsertIntoSplitScreenAction extends Tv2PieceAction {
  metadata: {
    contentType: Tv2ActionContentType.SPLIT_SCREEN
    insertedContentType: Tv2ActionContentType
  }
}

export interface Tv2PlaceholderAction extends PlaceholderAction {
  metadata: {
    contentType: Tv2ActionContentType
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
    contentType: Tv2ActionContentType.PLACEHOLDER
    scope: PlaceholderActionScope.ON_AIR_SEGMENT
    allowedContentTypes: Tv2ActionContentType[]
  }
}
