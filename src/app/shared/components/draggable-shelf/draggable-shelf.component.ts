import { Component, ElementRef, HostBinding, HostListener, Input, OnInit, ViewChild } from '@angular/core'
import { Icon, IconSize } from '../../enums/icon'
import { IconButtonComponent } from '../icon-button/icon-button.component';

interface PositionData {
  heightInPixels: number
  isCollapsed: boolean
}
@Component({
    selector: 'alba-draggable-shelf',
    templateUrl: './draggable-shelf.component.html',
    styleUrls: ['./draggable-shelf.component.scss'],
    standalone: true,
    imports: [IconButtonComponent],
})
export class DraggableShelfComponent implements OnInit {
  @Input()
  public localStorageKey?: string

  public isCollapsed: boolean = false
  public heightInPixels: number = 0

  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  private isDragging: boolean
  private timeoutHandler: ReturnType<typeof setTimeout>

  @ViewChild('dragHandle')
  private readonly dragHandleElement: ElementRef<HTMLDivElement>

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
    if (!this.isDragging) {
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

  @HostListener('pointerdown', ['$event'])
  public onPointerDown(event: PointerEvent): void {
    if (!this.dragHandleElement.nativeElement.contains(event.target as Node | null)) {
      return
    }

    this.timeoutHandler = setTimeout(() => {
      this.isDragging = true
      this.dragShelf(event.y)
      this.isCollapsed = false
    }, 150)
  }

  @HostListener('window:pointermove', ['$event'])
  public onPointerMove(event: PointerEvent): void {
    if (!this.isDragging) {
      return
    }
    this.dragShelf(event.y)
  }

  @HostListener('window:pointerup')
  public onPointerUp(): void {
    if (this.timeoutHandler) {
      clearTimeout(this.timeoutHandler)
    }
    this.storePositionData()
    this.isDragging = false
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
