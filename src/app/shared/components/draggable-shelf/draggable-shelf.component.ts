import { Component, HostBinding, HostListener, Input, OnInit } from '@angular/core'
import { Icon, IconSize } from '../../enums/icon'

interface PositionData {
  heightInPixels: number
  isCollapsed: boolean
}
enum DragState {
  START_DRAGGING,
  END_DRAGGING,
}
@Component({
  selector: 'sofie-draggable-shelf',
  templateUrl: './draggable-shelf.component.html',
  styleUrls: ['./draggable-shelf.component.scss'],
})
export class DraggableShelfComponent implements OnInit {
  public isCollapsed: boolean = false
  public heightInPixels: number = 0

  protected readonly Icon = Icon
  protected readonly IconSize = IconSize
  private _currentState: DragState = DragState.END_DRAGGING

  @Input()
  public localStorageKey?: string

  public ngOnInit(): void {
    this.loadInitialPosition()
  }

  private loadInitialPosition(): void {
    if (!this.localStorageKey) {
      return
    }

    const positionDataAsText: string | null = window.localStorage.getItem(this.localStorageKey)
    if (!positionDataAsText) {
      return
    }

    try {
      const positionData: PositionData = JSON.parse(positionDataAsText)
      this.isCollapsed = positionData.isCollapsed
      this.heightInPixels = positionData.heightInPixels
    } catch {}
  }

  @HostBinding('style.flex-basis.px')
  @HostBinding('style.height.px')
  public get displayHeight(): number {
    if (this.isCollapsed) {
      return 0
    }
    return this.heightInPixels
  }

  @HostListener('mousedown')
  public onMouseDragStart(): void {
    this._currentState = DragState.START_DRAGGING
  }

  @HostListener('window:mousemove', ['$event'])
  public onMouseDragMove(event: MouseEvent): void {
    if (this._currentState === DragState.START_DRAGGING) {
      this.heightInPixels = Math.max(0, window.innerHeight - event.clientY)
    }
  }

  @HostListener('window:mouseup')
  public onMouseDragUp(): void {
    this._currentState = DragState.END_DRAGGING
    this.storePositionData()
  }

  @HostListener('touchstart')
  public onTouchDragStart(): void {
    this._currentState = DragState.START_DRAGGING
  }

  @HostListener('touchmove', ['$event'])
  public onTouchDragMove(event: TouchEvent): void {
    if (this._currentState === DragState.START_DRAGGING) {
      this.heightInPixels = Math.max(0, window.innerHeight - event.touches[0].clientY)
    }
  }

  @HostListener('touchend')
  public onTouchDragEnd(): void {
    this._currentState = DragState.END_DRAGGING
    this.storePositionData()
  }

  private storePositionData(): void {
    if (!this.localStorageKey) {
      return
    }
    const positionData: PositionData = {
      heightInPixels: this.heightInPixels,
      isCollapsed: this.isCollapsed,
    }
    window.localStorage.setItem(this.localStorageKey, JSON.stringify(positionData))
  }

  protected toggleCollapse(): void {
    this.isCollapsed = !this.isCollapsed
    this.storePositionData()
  }
}
