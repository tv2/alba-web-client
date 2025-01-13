import { Component, HostBinding, HostListener, Input, OnInit } from '@angular/core'
import { Icon, IconSize } from '../../enums/icon'

interface PositionData {
  heightInPixels: number
  isCollapsed: boolean
}
@Component({
  selector: 'sofie-draggable-shelf',
  templateUrl: './draggable-shelf.component.html',
  styleUrls: ['./draggable-shelf.component.scss'],
})
export class DraggableShelfComponent implements OnInit {
  @Input()
  public localStorageKey?: string

  public isCollapsed: boolean = false
  public heightInPixels: number = 0

  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  private isDragging: boolean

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

  private dragShelf(positionToDragTo: number): void {
    if (this.isDragging) {
      return
    }
    this.heightInPixels = Math.max(0, window.innerHeight - positionToDragTo)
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
    this.isDragging = true
  }

  @HostListener('window:mousemove', ['$event'])
  public onMouseDragMove(event: MouseEvent): void {
    this.dragShelf(event.clientY)
  }

  @HostListener('window:mouseup')
  public onMouseDragUp(): void {
    this.isDragging = false
    this.storePositionData()
  }

  @HostListener('touchstart')
  public onTouchDragStart(): void {
    this.isDragging = true
  }

  @HostListener('touchmove', ['$event'])
  public onTouchDragMove(event: TouchEvent): void {
    this.dragShelf(event.touches[0].clientY)
  }

  @HostListener('touchend')
  public onTouchDragEnd(): void {
    this.isDragging = false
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
