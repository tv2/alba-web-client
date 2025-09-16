import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, HostListener, Input, OnChanges, SimpleChange, SimpleChanges, ViewChild } from '@angular/core'
import { debounceTime, Subject } from 'rxjs'
import { TimerPipe } from '../../../shared/pipes/timer/timer.pipe'
import { Canvas, TimelineMarkersRenderer } from '../../services/timeline-markers-renderer.service'

const RESIZE_DEBOUNCE_DURATION_IN_MS: number = 10

@Component({
  selector: 'alba-timeline-markers',
  templateUrl: './timeline-markers.component.html',
  styleUrls: ['./timeline-markers.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class TimelineMarkersComponent implements AfterViewInit, OnChanges {
  protected time: number

  @Input()
  public minimumTime: number

  @Input()
  public pixelsPerSecond: number

  @ViewChild('canvasElement')
  public canvasElement: ElementRef<HTMLCanvasElement>

  private canvas: Canvas | undefined

  private readonly resizeSubject: Subject<void> = new Subject<void>()

  constructor(
    private readonly containerElement: ElementRef,
    private readonly timelineMarkersRenderer: TimelineMarkersRenderer,
    private readonly timerPipe: TimerPipe
  ) {}

  @HostListener('window:resize')
  public onResize(): void {
    this.resizeSubject.next()
  }

  public ngAfterViewInit(): void {
    this.canvas = this.getCanvas()
    this.resizeSubject.pipe(debounceTime(RESIZE_DEBOUNCE_DURATION_IN_MS)).subscribe(() => {
      this.updateCanvasSize()
      this.render()
    })
    this.updateCanvasSize()
    this.render()
    this.resizeSubject.next()
  }

  private getCanvas(): Canvas {
    if (!this.containerElement) {
      throw new Error('Canvas Container not loaded!')
    }

    if (!this.canvasElement) {
      throw new Error('Canvas not loaded!')
    }

    return this.timelineMarkersRenderer.getCanvas(this.canvasElement.nativeElement)
  }

  private updateCanvasSize(): void {
    if (!this.canvas) {
      return
    }
    this.timelineMarkersRenderer.updateCanvasSize(this.canvas)
  }

  private render(): void {
    if (!this.canvas) {
      return
    }
    this.timelineMarkersRenderer.render(this.canvas, this.time, this.pixelsPerSecond)
  }

  public ngOnChanges(changes: SimpleChanges): void {
    const pixelsPerSecondChange: SimpleChange | undefined = changes['pixelsPerSecond']
    if (pixelsPerSecondChange) {
      this.render()
      return
    }
  }

  public setTime(time: number): void {
    this.time = time
    this.render()
  }
}
