import { Injectable } from '@angular/core'
import { BehaviorSubject, Observable, SubscriptionLike } from 'rxjs'
import { KeyBinding } from 'src/app/keyboard/value-objects/key-binding'
import { KeyBindingService } from '../abstractions/key-binding.service'
import { TriggerStateService } from '../../core/services/trigger-state.service'
import { ActionStateService } from '../../shared/services/action-state.service'
import { ActionTrigger, MacroTrigger, Trigger } from '../../shared/models/trigger'
import { Action } from '../../shared/models/action'
import { RundownStateService } from '../../core/services/rundown-state.service'
import { Rundown } from '../../core/models/rundown'
import { Tv2ActionParser } from '../../shared/abstractions/tv2-action-parser.service'
import { SystemKeyBindingFactory } from '../factories/system-key-binding-factory.service'
import { Tv2Action, Tv2ContentPlaceholderAction, Tv2InsertIntoSplitScreenAction } from '../../shared/models/tv2-action'
import { Logger } from '../../core/abstractions/logger.service'
import { StyledKeyBinding } from '../../keyboard/value-objects/styled-key-binding'
import { ActionService } from '../../shared/abstractions/action.service'
import { RundownMode } from '../../core/enums/rundown-mode'
import { PlaceholderActionScope, PlaceholderActionType } from '../../shared/models/action-type'
import { Segment } from '../../core/models/segment'
import { TriggerType } from '../../shared/enums/trigger-type'
import { PlayoutContentType } from '../../core/enums/playout-content-type'
import { Macro } from '../../shared/models/macro'
import { MacroStateService } from '../../core/services/macro-state.service'
import { KeyboardTriggerData } from '../../shared/models/keyboard-trigger-data'
import { MacroHttpService } from '../../shared/services/http/macro-http.service'

const CAMERA_COLOR: string = 'var(--tv2-camera-color)'
const REMOTE_COLOR: string = 'var(--tv2-remote-color)'
const SPLIT_SCREEN_COLOR: string = 'var(--split-screen-gradient)'
const SPLIT_SCREEN_TOP_COLOR: string = 'var(--tv2-split-screen-upper)'
const SPLIT_SCREEN_BOTTOM_COLOR: string = 'var(--tv2-split-screen-lower)'
const REPLAY_COLOR: string = 'var(--tv2-replay-color)'
const VIDEO_CLIP_COLOR: string = 'var(--tv2-video-clip-color)'
const GRAPHICS_COLOR: string = 'var(--tv2-graphics-color)'
const TRANSITION_COLOR: string = 'var(--tv2-transition-color)'

@Injectable()
export class TriggerProducerKeyBindingService implements KeyBindingService {
  private systemActions: Tv2Action[] = []
  private rundownActions: Tv2Action[] = []
  private actions: Tv2Action[] = []
  private macros: Macro[] = []
  private rundown?: Rundown
  private systemKeyBindings: KeyBinding[] = []
  private triggerKeyBindings: KeyBinding[] = []
  private keyBindingsSubject: BehaviorSubject<KeyBinding[]> = new BehaviorSubject(this.systemKeyBindings)

  private triggers: Trigger[] = []
  private readonly triggersWithAction: Map<ActionTrigger<KeyboardTriggerData>, Tv2Action> = new Map()
  private readonly triggersWithMacro: Map<MacroTrigger<KeyboardTriggerData>, Macro> = new Map()

  private triggerSubscription?: SubscriptionLike
  private actionSubscription?: SubscriptionLike
  private macroSubscription?: SubscriptionLike
  private systemActionSubscription?: SubscriptionLike
  private rundownSubscription?: SubscriptionLike

  private readonly logger: Logger

  constructor(
    private readonly triggerStateService: TriggerStateService,
    private readonly actionStateService: ActionStateService,
    private readonly macroStateService: MacroStateService,
    private readonly rundownStateService: RundownStateService,
    private readonly actionParser: Tv2ActionParser,
    private readonly systemKeyBindingFactory: SystemKeyBindingFactory,
    private readonly actionService: ActionService,
    private readonly macroService: MacroHttpService,
    logger: Logger
  ) {
    this.logger = logger.tag('TriggerProducerKeyBindingService')
  }

  public init(rundownId: string): void {
    if (this.actionSubscription) {
      this.logger.warn('Already initialized TriggerProducerKeyBindingService.')
      return
    }
    this.triggerSubscription = this.triggerStateService.getTriggerObservable().subscribe(triggers => this.onTriggersChanged(triggers))

    this.actionStateService
      .subscribeToRundownActions(rundownId)
      .then(observable =>
        observable.subscribe(actions => {
          this.rundownActions = this.setValidActions(actions)
          this.onActionsChanged()
        })
      )
      .then(subscription => (this.actionSubscription = subscription))
      .catch(error => this.logger.data(error).error('Error while listening to Action events'))

    this.actionStateService
      .subscribeToSystemActions()
      .then(observable =>
        observable.subscribe(systemActions => {
          this.systemActions = this.setValidActions(systemActions)
          this.onActionsChanged()
        })
      )
      .then(subscription => (this.systemActionSubscription = subscription))
      .catch(error => this.logger.data(error).error('Error while listening to Action events'))

    this.macroSubscription = this.macroStateService.subscribeToMacros().subscribe(macros => {
      this.macros = macros
    })

    this.rundownStateService
      .subscribeToRundown(rundownId)
      .then(observable => observable.subscribe(rundown => this.onRundownChanged(rundown)))
      .then(subscription => (this.rundownSubscription = subscription))
      .catch(error => this.logger.data(error).error('Error while listening to Rundown events'))
  }

  private onTriggersChanged(triggers: Trigger[]): void {
    this.setValidKeyboardTriggers(triggers)
    this.mapTriggersToActionsAndMacros()
    this.updateTriggerKeybindings()
    this.emitKeybindings()
  }

  private setValidKeyboardTriggers(triggers: Trigger[]): void {
    this.triggers = triggers.map(trigger => trigger as Trigger).filter(trigger => 'keys' in trigger.data)
  }

  private mapTriggersToActionsAndMacros(): void {
    if ((this.actions.length === 0 && this.macros.length === 0) || this.triggers.length === 0) {
      return
    }
    this.triggersWithAction.clear()
    this.triggersWithMacro.clear()

    this.triggers.forEach(trigger => {
      switch (trigger.type) {
        case TriggerType.ACTION: {
          const action: Tv2Action | undefined = this.findActionForTrigger(trigger)
          if (!action) {
            return
          }
          this.triggersWithAction.set(trigger, action)
          break
        }
        case TriggerType.MACRO: {
          const macro: Macro | undefined = this.findMacroForTrigger(trigger)
          if (!macro) {
            return
          }
          this.triggersWithMacro.set(trigger, macro)
          break
        }
      }
    })
  }

  private findActionForTrigger(actionTrigger: ActionTrigger): Tv2Action | undefined {
    const action: Tv2Action | undefined = this.actions.find(action => action.id === actionTrigger.actionId)
    if (action?.type === PlaceholderActionType.CONTENT) {
      return this.findActionForContentPlaceholderAction(action as Tv2ContentPlaceholderAction, actionTrigger)
    }
    return action
  }

  private findMacroForTrigger(macroTrigger: MacroTrigger): Macro | undefined {
    return this.macros.find(macro => macro.id === macroTrigger.macroId)
  }

  private findActionForContentPlaceholderAction(placeholderAction: Tv2ContentPlaceholderAction, trigger: ActionTrigger): Tv2Action | undefined {
    if (trigger.type !== TriggerType.ACTION) {
      return
    }

    const filterCallback: (action: Tv2Action) => boolean = this.getActionFilterCallbackForPlaceholderAction(placeholderAction)

    const actionsForSegmentToSearch: Tv2Action[] = this.actions.filter(filterCallback).sort((a, b) => a.rank - b.rank)
    const indexToSelect: number = trigger.actionArguments as number // We know this is a number because of Tv2ContentPlaceholderAction.
    if (indexToSelect > actionsForSegmentToSearch.length) {
      return
    }
    return actionsForSegmentToSearch[indexToSelect - 1] // indexToSelect is one-indexed, so we need to subtract one to get the correct index.
  }

  private getActionFilterCallbackForPlaceholderAction(placeholderAction: Tv2ContentPlaceholderAction): (action: Tv2Action) => boolean {
    switch (placeholderAction.metadata.scope) {
      case PlaceholderActionScope.ON_AIR_SEGMENT: {
        const onAirSegment: Segment | undefined = this.rundown?.segments.find(segment => segment.isOnAir)
        if (!onAirSegment) {
          break
        }
        return action => Math.floor(action.rank) === onAirSegment.rank && placeholderAction.metadata.allowedContentTypes.includes(action.metadata.playoutContent.type)
      }
      default: {
        this.logger.warn(`Placeholder scope ${placeholderAction.metadata.scope} is not supported.`)
      }
    }
    return () => false
  }

  private updateTriggerKeybindings(): void {
    const rundownId: string | undefined = this.rundown?.id
    if (!rundownId) {
      return
    }
    const actionTriggerKeybindings: KeyBinding[] = Array.from(this.triggersWithAction, ([trigger, action]) => this.createActionTriggerKeyBinding(action, trigger, rundownId))
    const macroTriggerKeybindings: KeyBinding[] = Array.from(this.triggersWithMacro, ([trigger, macro]) => this.createMacroTriggerKeyBinding(macro, trigger, rundownId))
    this.triggerKeyBindings = [...actionTriggerKeybindings, ...macroTriggerKeybindings]
  }

  private emitKeybindings(): void {
    this.keyBindingsSubject.next([...this.systemKeyBindings, ...this.triggerKeyBindings])
  }

  private createActionTriggerKeyBinding(action: Tv2Action, trigger: ActionTrigger<KeyboardTriggerData>, rundownId: string): StyledKeyBinding {
    return this.createTriggerKeyBinding(
      trigger,
      this.getTriggerLabel(trigger, action),
      () => this.actionService.executeAction(action.id, rundownId, trigger.actionArguments).subscribe(),
      this.getKeyBindingBackgroundColour(trigger, action)
    )
  }

  private createTriggerKeyBinding(trigger: Trigger, label: string, onMatchCallback: () => void, backgroundColor: string): StyledKeyBinding {
    return {
      keys: trigger.data.keys,
      mappedKeys: trigger.data.mappedToKeys,
      label,
      onMatched: onMatchCallback,
      shouldMatchOnKeyRelease: true,
      useExclusiveMatching: true,
      useOrderedMatching: false,
      background: backgroundColor,
    }
  }

  private createMacroTriggerKeyBinding(macro: Macro, trigger: MacroTrigger<KeyboardTriggerData>, rundownId: string): StyledKeyBinding {
    return this.createTriggerKeyBinding(trigger, this.getTriggerLabel(trigger, macro), () => this.macroService.executeMacro(macro, rundownId).subscribe(), trigger.data.overrideColor ?? '')
  }

  private getTriggerLabel(trigger: Trigger, entity: Tv2Action | Macro): string {
    if (trigger.data.label) {
      return trigger.data.label
    }
    return entity.name
  }

  private getKeyBindingBackgroundColour(trigger: Trigger, action: Tv2Action): string {
    const playoutContentType: PlayoutContentType = action.metadata.playoutContent.type
    if ([PlayoutContentType.SPLIT_SCREEN, PlayoutContentType.SPLIT_SCREEN_INPUT].includes(playoutContentType)) {
      return this.getBackgroundColorForSplitScreen(trigger, action)
    }

    if (trigger.data.overrideColor) {
      return trigger.data.overrideColor
    }
    return this.getActionContentTypeBackgroundColor(playoutContentType)
  }

  private getActionContentTypeBackgroundColor(contentType: PlayoutContentType): string {
    switch (contentType) {
      case PlayoutContentType.CAMERA: {
        return CAMERA_COLOR
      }
      case PlayoutContentType.REMOTE: {
        return REMOTE_COLOR
      }
      case PlayoutContentType.SPLIT_SCREEN: {
        return SPLIT_SCREEN_COLOR
      }
      case PlayoutContentType.REPLAY: {
        return REPLAY_COLOR
      }
      case PlayoutContentType.VIDEO_CLIP: {
        return VIDEO_CLIP_COLOR
      }
      case PlayoutContentType.GRAPHICS: {
        return GRAPHICS_COLOR
      }
      case PlayoutContentType.TRANSITION: {
        return TRANSITION_COLOR
      }
      default: {
        return ''
      }
    }
  }

  private getBackgroundColorForSplitScreen(trigger: Trigger, action: Tv2Action): string {
    const overrideColor: string | undefined = trigger.data.overrideColor
    if (this.isInsertIntoSplitScreenAction(action)) {
      return this.createSplitScreenGradient(overrideColor || this.getActionContentTypeBackgroundColor(action.metadata.insertedContentType), SPLIT_SCREEN_BOTTOM_COLOR)
    }
    const topColor: string = overrideColor || SPLIT_SCREEN_TOP_COLOR
    return this.createSplitScreenGradient(topColor, SPLIT_SCREEN_BOTTOM_COLOR)
  }

  private createSplitScreenGradient(topColor: string, bottomColor: string): string {
    return `linear-gradient(to bottom, ${topColor} 50%, ${bottomColor} 50%)`
  }

  private isInsertIntoSplitScreenAction(action: Tv2Action): action is Tv2InsertIntoSplitScreenAction {
    return action.metadata.playoutContent.type === PlayoutContentType.SPLIT_SCREEN_INPUT && 'insertedContentType' in action.metadata
  }

  private onActionsChanged(): void {
    this.actions = [...this.rundownActions, ...this.systemActions]

    this.mapTriggersToActionsAndMacros()
    this.updateTriggerKeybindings()
    this.emitKeybindings()
  }

  private setValidActions(actions: Action[]): Tv2Action[] {
    return actions.reduce((tv2Actions: Tv2Action[], action: Action) => {
      try {
        return [...tv2Actions, this.actionParser.parseTv2Action(action)]
      } catch (error) {
        this.logger.data({ error, action }).warn('Received invalid Tv2Action')
      }
      return tv2Actions
    }, [] as Tv2Action[])
  }

  private onRundownChanged(rundown?: Rundown): void {
    if (!rundown) {
      return
    }
    this.rundown = rundown
    this.mapTriggersToActionsAndMacros()
    this.updateTriggerKeybindings()
    this.updateSystemKeyBindings()
    this.emitKeybindings()
  }

  private updateSystemKeyBindings(): void {
    this.systemKeyBindings = this.createSystemKeyBindings()
  }

  private createSystemKeyBindings(): KeyBinding[] {
    if (!this.rundown) {
      return []
    }

    switch (this.rundown.mode) {
      case RundownMode.ACTIVE: {
        return this.systemKeyBindingFactory.createActiveRundownKeyBindings(this.rundown)
      }
      case RundownMode.REHEARSAL: {
        return this.systemKeyBindingFactory.createRehearsalRundownKeyBindings(this.rundown)
      }
      case RundownMode.INACTIVE: {
        return this.systemKeyBindingFactory.createInactiveRundownKeyBindings(this.rundown)
      }
    }
  }

  public subscribeToKeyBindings(): Observable<KeyBinding[]> {
    return this.keyBindingsSubject.asObservable()
  }

  public destroy(): void {
    this.systemKeyBindings = []
    this.keyBindingsSubject.complete()
    this.keyBindingsSubject = new BehaviorSubject(this.systemKeyBindings)

    this.triggerSubscription?.unsubscribe()
    delete this.triggerSubscription
    this.actionSubscription?.unsubscribe()
    delete this.actionSubscription
    this.macroSubscription?.unsubscribe()
    delete this.macroSubscription
    this.systemActionSubscription?.unsubscribe()
    delete this.systemActionSubscription
    this.rundownSubscription?.unsubscribe()
    delete this.rundownSubscription
  }
}
