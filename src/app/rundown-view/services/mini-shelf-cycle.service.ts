import { Injectable } from '@angular/core'
import { Segment } from '../../core/models/segment'
import { ActionService } from '../../shared/abstractions/action.service'
import { Tv2Binding, Tv2ActionContentType, Tv2VideoClipAction, Tv2BindingType } from '../../shared/models/tv2-action'
import { MiniShelfNavigationService } from './mini-shelf-navigation.service'
import { Rundown } from '../../core/models/rundown'
import { ActionStateService } from '../../shared/services/action-state.service'
import { Action } from '../../shared/models/action'
import { Logger } from '../../core/abstractions/logger.service'
import { NotificationService } from '../../shared/services/notification.service'

@Injectable()
export class MiniShelfCycleService {
  private readonly logger: Logger

  constructor(
    private readonly miniShelfNavigationService: MiniShelfNavigationService,
    private readonly actionStateService: ActionStateService,
    private readonly actionService: ActionService,
    private readonly notificationService: NotificationService,
    logger: Logger
  ) {
    this.logger = logger.tag('MiniShelfCycleService')
  }
  public cycleMiniShelfForward(rundown: Rundown): void {
    try {
      const rundownActions: Tv2Binding[] = this.actionStateService.getRundownActions(rundown.id) as Tv2Binding[]
      const nextMiniShelfSegment: Segment = this.miniShelfNavigationService.getNextMiniShelfSegment(rundown, rundownActions)
      const nextMiniShelfAction: Action = this.getActionForMiniShelfSegment(nextMiniShelfSegment, rundownActions)
      this.actionService.executeAction(nextMiniShelfAction.id, rundown.id).subscribe()
    } catch (error) {
      this.logger.data(error).error('Failed cycling forwards in mini shelves.')
      this.notificationService.createErrorNotification($localize`mini-shelf-cycle.error.forwards-cycle`)
    }
  }

  private getActionForMiniShelfSegment(segment: Segment, rundownActions: Tv2Binding[]): Action {
    const videoClipFilename: string | undefined = segment.metadata?.miniShelfVideoClipFile
    if (!videoClipFilename) {
      throw new Error('Unable to extract video clip filename.')
    }
    const videoClipAction: Tv2Binding | undefined = rundownActions.find(
      action => {
        if (action.bindingType !== Tv2BindingType.ACTION_BINDING) {
          return undefined
        }
        return segment.name === action.name && action.metadata.contentType === Tv2ActionContentType.VIDEO_CLIP && (action as Tv2VideoClipAction).metadata.fileName === videoClipFilename
      }
    )
    if (!videoClipAction) {
      throw new Error('Unable to find video clip action.')
    }
    return videoClipAction as Action
  }

  public cycleMiniShelfBackward(rundown: Rundown): void {
    try {
      const rundownActions: Tv2Binding[] = this.actionStateService.getRundownActions(rundown.id) as Tv2Binding[]
      const nextMiniShelfSegment: Segment = this.miniShelfNavigationService.getPreviousMiniShelfSegment(rundown, rundownActions)
      const nextMiniShelfAction: Action = this.getActionForMiniShelfSegment(nextMiniShelfSegment, rundownActions)
      this.actionService.executeAction(nextMiniShelfAction.id, rundown.id).subscribe()
    } catch (error) {
      this.logger.data(error).error('Failed cycling backwards in mini shelves.')
      this.notificationService.createErrorNotification($localize`mini-shelf-cycle.error.backwards-cycle`)
    }
  }
}
