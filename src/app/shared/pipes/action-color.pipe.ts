import { Pipe, PipeTransform } from '@angular/core'
import { PlayoutContentType } from '../../core/enums/playout-content-type'

@Pipe({
  name: 'playoutContentColorClass',
})
export class PlayoutContentColorClassPipe implements PipeTransform {
  public transform(value: PlayoutContentType): string {
    console.log(value)
    switch (value) {
      case PlayoutContentType.CAMERA: {
        return 'camera-color'
      }
      case PlayoutContentType.VIDEO_CLIP: {
        return 'video-clip-color'
      }
      case PlayoutContentType.REPLAY: {
        return 'replay-color'
      }
      case PlayoutContentType.SPLIT_SCREEN_INPUT:
      case PlayoutContentType.SPLIT_SCREEN: {
        return 'split-screen-color'
      }
      case PlayoutContentType.GRAPHICS: {
        return 'graphics-color'
      }
      case PlayoutContentType.REMOTE: {
        return 'remote-color'
      }
      case PlayoutContentType.AUDIO:
      case PlayoutContentType.ROBOT:
      case PlayoutContentType.TRANSITION:
      case PlayoutContentType.UNKNOWN:
      default: {
        return ''
      }
    }
  }
}
