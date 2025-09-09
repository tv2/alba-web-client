import { Pipe, PipeTransform } from '@angular/core'
import { PlayoutContentType } from '../../core/enums/playout-content-type'

@Pipe({
    name: 'translatePlayoutContentType',
    standalone: true,
})
export class TranslatePlayoutContentTypePipe implements PipeTransform {
  public transform(value: PlayoutContentType): string {
    switch (value) {
      case PlayoutContentType.AUDIO:
        return $localize`global.audio.label`
      case PlayoutContentType.REMOTE:
        return $localize`global.remote.label`
      case PlayoutContentType.CAMERA:
        return $localize`global.camera.label`
      case PlayoutContentType.GRAPHICS:
        return $localize`global.graphics.label`
      case PlayoutContentType.REPLAY:
        return $localize`global.replay.label`
      case PlayoutContentType.ROBOT:
        return $localize`global.robot.label`
      case PlayoutContentType.SPLIT_SCREEN:
        return $localize`global.split-screen.label`
      case PlayoutContentType.TRANSITION:
        return $localize`global.transition.label`
      case PlayoutContentType.UNKNOWN:
        return $localize`global.unknown.label`
      case PlayoutContentType.VIDEO_CLIP:
        return $localize`global.video-clip.label`
      default:
        return value
    }
  }
}
