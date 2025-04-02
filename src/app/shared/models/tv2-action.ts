import { ActionArgumentSchemaType, PartAction, PieceAction, PlaceholderAction, SystemAction } from './action'
import { PlaceholderActionScope, PlaceholderActionType } from './action-type'
import { Macro } from './macro'

export type Tv2Binding = Tv2SystemAction | Tv2PartAction | Tv2PieceAction | Tv2PlaceholderAction | Tv2Macro

export enum Tv2BindingType {
  ACTION_BINDING = 'ACTION_BINDING',
  MACRO_BINDING = 'MACRO_BINDING',
}

export interface Tv2Macro  extends Macro {
  bindingType: Tv2BindingType.MACRO_BINDING
}

export interface Tv2SystemAction extends SystemAction {
  bindingType: Tv2BindingType.ACTION_BINDING
  metadata: {
    contentType: Tv2ActionContentType
  }
}

export interface Tv2PartAction extends PartAction {
  bindingType: Tv2BindingType.ACTION_BINDING
  metadata: {
    contentType: Tv2ActionContentType
  }
}
export interface Tv2PieceAction extends PieceAction {
  bindingType: Tv2BindingType.ACTION_BINDING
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
  bindingType: Tv2BindingType.ACTION_BINDING
  metadata: {
    contentType: Tv2ActionContentType.VIDEO_CLIP
    fileName: string
  }
}

export interface Tv2GraphicsAction extends Tv2PartAction {
  bindingType: Tv2BindingType.ACTION_BINDING
  metadata: {
    contentType: Tv2ActionContentType.GRAPHICS
    sourceName?: string
  }
}

export interface Tv2InsertIntoSplitScreenAction extends Tv2PieceAction {
  bindingType: Tv2BindingType.ACTION_BINDING
  metadata: {
    contentType: Tv2ActionContentType.SPLIT_SCREEN
    insertedContentType: Tv2ActionContentType
  }
}

export interface Tv2PlaceholderAction extends PlaceholderAction {
  bindingType: Tv2BindingType.ACTION_BINDING
  metadata: {
    contentType: Tv2ActionContentType
  }
}

export interface Tv2ContentPlaceholderAction extends Tv2PlaceholderAction {
  bindingType: Tv2BindingType.ACTION_BINDING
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

// function actionMetadataContentType(this: Tv2Binding) {
//   if (this.bindingType === Tv2BindingType.ACTION_BINDING) {
//     return this.metadata.contentType
//   }
//   throw new Error(`${this.bindingType} has it has no metadata`)
// }

// function actionArgument(this: Tv2Binding) {
//   if (this.bindingType === Tv2BindingType.ACTION_BINDING) {
//     return this.argument
//   }
//   throw new Error(`${this.bindingType} has it has no argument`)
// }

// // Extend the Tv2Binding interface to include the new methods
// declare global {
//   interface Tv2Binding {
//     getActionMetadataContentType(): Tv2ActionContentType
//     getActionArgument(): unknown
//   }
// }