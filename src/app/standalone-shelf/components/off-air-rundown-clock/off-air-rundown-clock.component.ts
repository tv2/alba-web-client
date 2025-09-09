import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { TimeService } from '../../../core/abstractions/time-service'
import { SystemInformationService } from '../../../shared/services/system-information.service'
import { DatePipe } from '@angular/common';

interface Vector {
  readonly x: number
  readonly y: number
}

@Component({
    selector: 'alba-off-air-rundown-clock',
    templateUrl: './off-air-rundown-clock.component.html',
    styleUrls: ['./off-air-rundown-clock.component.scss'],
    standalone: true,
    imports: [DatePipe],
})
export class OffAirRundownClockComponent implements OnInit, OnDestroy {
  protected systemName: string = ''
  protected timestamp: number = 0
  protected lastFrameTimestamp: number = 0
  protected shouldAnimate: boolean = true
  protected position: Vector = { x: 0, y: 0 }
  protected speed: Vector = { x: 0, y: 0 }
  protected velocity: number = 1.5

  @ViewChild('badge')
  protected badge: ElementRef<HTMLDivElement>

  constructor(
    private readonly systemInformationService: SystemInformationService,
    private readonly timeService: TimeService
  ) {}

  public ngOnInit(): void {
    this.systemInformationService.getSystemInformation().subscribe(systemInformation => {
      this.systemName = systemInformation.name
    })
    setTimeout(() => this.startAnimation())
  }

  private startAnimation(): void {
    this.position = this.getCenterPositionOfViewport()
    this.speed = this.getRandomSpeedVector()
    this.animate()
  }

  private getCenterPositionOfViewport(): Vector {
    const rect: DOMRect | undefined = this.badge?.nativeElement.getBoundingClientRect()
    const badgeWidthInPx: number = rect?.width ?? 0
    const badgeHeightInPx: number = rect?.height ?? 0

    const viewportWidthInPx: number = window.innerWidth
    const viewportHeightInPx: number = window.innerHeight
    return {
      x: (viewportWidthInPx - badgeWidthInPx) / 2,
      y: (viewportHeightInPx - badgeHeightInPx) / 2,
    }
  }

  private getRandomSpeedVector(): Vector {
    const x: number = 2 * (Math.random() - 0.5)
    const y: number = 2 * (Math.random() - 0.5)
    const length: number = Math.sqrt(x * x + y * y)
    return {
      x: (this.velocity * x) / length,
      y: (this.velocity * y) / length,
    }
  }

  private animate(): void {
    this.timestamp = this.timeService.getTime()
    this.updateSpeed()
    this.updatePosition()
    this.clampBadgeToViewport()
    this.updateBadgePosition()
    this.lastFrameTimestamp = this.timestamp
    if (!this.shouldAnimate) {
      return
    }
    requestAnimationFrame(this.animate.bind(this))
  }

  private updatePosition(): void {
    this.position = {
      x: this.position.x + this.speed.x,
      y: this.position.y + this.speed.y,
    }
  }

  private updateBadgePosition(): void {
    if (this.badge) {
      this.badge.nativeElement.style.transform = `translate3d(${this.position.x}px, ${this.position.y}px, 0.1px)`
    }
  }

  private updateSpeed(): void {
    if (!this.badge) {
      return
    }
    const boundingBox: DOMRect = this.badge.nativeElement.getBoundingClientRect()
    if (this.doesBoundingBoxCollideWithHorizontalViewportBorder(boundingBox)) {
      this.speed = {
        x: -this.speed.x,
        y: this.speed.y,
      }
    }

    if (this.doesBoundingBoxCollideWithVerticalViewportBorder(boundingBox)) {
      this.speed = {
        x: this.speed.x,
        y: -this.speed.y,
      }
    }
  }

  private doesBoundingBoxCollideWithHorizontalViewportBorder(boundingBox: DOMRect): boolean {
    return (boundingBox.x <= 0 && this.speed.x < 0) || (boundingBox.x + boundingBox.width >= window.innerWidth && this.speed.x > 0)
  }

  private doesBoundingBoxCollideWithVerticalViewportBorder(boundingBox: DOMRect): boolean {
    return (boundingBox.y <= 0 && this.speed.y < 0) || (boundingBox.y + boundingBox.height >= window.innerHeight && this.speed.y > 0)
  }

  private clampBadgeToViewport(): void {
    if (!this.badge) {
      return
    }
    const boundingBox: DOMRect = this.badge.nativeElement.getBoundingClientRect()
    this.position = {
      x: Math.max(0, Math.min(window.innerWidth - boundingBox.width, this.position.x)),
      y: Math.max(0, Math.min(window.innerHeight - boundingBox.height, this.position.y)),
    }
  }

  public ngOnDestroy(): void {
    this.shouldAnimate = false
  }
}
