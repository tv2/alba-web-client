import { Injectable } from '@angular/core'
import { Segment } from '../../core/models/segment'
import { ActionService } from '../../shared/abstractions/action.service'
import { Tv2Action, Tv2VideoClipAction } from '../../shared/models/tv2-action'
import { MiniShelfNavigationService } from './mini-shelf-navigation.service'
import { Rundown } from '../../core/models/rundown'
import { ActionStateService } from '../../shared/services/action-state.service'
import { Action } from '../../shared/models/action'
import { Logger } from '../../core/abstractions/logger.service'
import { NotificationService } from '../../shared/services/notification.service'
import { PlayoutContentType } from '../../core/enums/playout-content-type'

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
      const rundownActions: Tv2Action[] = this.actionStateService.getRundownActions(rundown.id) as Tv2Action[]
      const nextMiniShelfSegment: Segment = this.miniShelfNavigationService.getNextMiniShelfSegment(rundown, rundownActions)
      const nextMiniShelfAction: Action = this.getActionForMiniShelfSegment(nextMiniShelfSegment, rundownActions)
      this.actionService.executeAction(nextMiniShelfAction.id, rundown.id).subscribe()
    } catch (error) {
      this.logger.data(error).error('Failed cycling forwards in mini shelves.')
      this.notificationService.createErrorNotification($localize`mini-shelf-cycle.error.forwards-cycle`)
    }
  }

  private getActionForMiniShelfSegment(segment: Segment, rundownActions: Tv2Action[]): Action {
    const videoClipFilename: string | undefined = segment.metadata?.miniShelfVideoClipFile
    if (!videoClipFilename) {
      throw new Error('Unable to extract video clip filename.')
    }
    const videoClipAction: Action | undefined = rundownActions.find(
      action => segment.name === action.name && action.metadata.playoutContent.type === PlayoutContentType.VIDEO_CLIP && (action as Tv2VideoClipAction).metadata.fileName === videoClipFilename
    )
    if (!videoClipAction) {
      throw new Error('Unable to find video clip action.')
    }
    return videoClipAction
  }

  public cycleMiniShelfBackward(rundown: Rundown): void {
    try {
      const rundownActions: Tv2Action[] = this.actionStateService.getRundownActions(rundown.id) as Tv2Action[]
      const nextMiniShelfSegment: Segment = this.miniShelfNavigationService.getPreviousMiniShelfSegment(rundown, rundownActions)
      const nextMiniShelfAction: Action = this.getActionForMiniShelfSegment(nextMiniShelfSegment, rundownActions)
      this.actionService.executeAction(nextMiniShelfAction.id, rundown.id).subscribe()
    } catch (error) {
      this.logger.data(error).error('Failed cycling backwards in mini shelves.')
      this.notificationService.createErrorNotification($localize`mini-shelf-cycle.error.backwards-cycle`)
    }
  }
}
