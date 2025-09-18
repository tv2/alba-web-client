import { TimerPipe } from '../../shared/pipes/timer/timer.pipe'
import { Injectable } from '@angular/core'

export interface Canvas {
  element: HTMLCanvasElement
  context: CanvasRenderingContext2D
}

interface Point {
  x: number
  y: number
}

const TEXT_STYLE: string = '15px arial'
const TEXT_MIDDLE_POSITION: number = 13
const SECTION_TOP_POSITION: number = 16
const SUBSECTION_TOP_POSITION: number = 22

@Injectable()
export class TimelineMarkersRenderer {
  private readonly secondsPerSection: number = 5
  private readonly subsectionsPerSection: number = 5

  constructor(private readonly timerPipe: TimerPipe) {}

  public render(canvas: Canvas, timeOffsetInMs: number, pixelsPerSecond: number): void {
    this.clearCanvas(canvas)
    this.drawSubsections(canvas, timeOffsetInMs, pixelsPerSecond)
    this.drawSections(canvas, timeOffsetInMs, pixelsPerSecond)
    this.drawTimestamps(canvas, timeOffsetInMs, pixelsPerSecond)
  }

  private drawSubsections(canvas: Canvas, timeOffsetInMs: number, pixelsPerSecond: number): void {
    const subsectionWidth: number = (pixelsPerSecond * this.secondsPerSection) / this.subsectionsPerSection
    const subsectionCount: number = this.subsectionsPerSection + Math.ceil(canvas.element.offsetWidth / subsectionWidth)
    const timeOffsetInPixels: number = pixelsPerSecond * ((timeOffsetInMs / 1000) % this.secondsPerSection)
    for (let i = 0; i < subsectionCount; i++) {
      this.drawSubsectionIfNotCollidingWithSection(canvas, i, subsectionWidth, timeOffsetInPixels)
    }
  }

  private drawSubsectionIfNotCollidingWithSection(canvas: Canvas, subsectionIndex: number, subsectionWidth: number, timeOffsetInPixels: number): void {
    if (subsectionIndex % this.subsectionsPerSection === 0) {
      return
    }
    this.drawSubsectionFromIndex(canvas, subsectionIndex, subsectionWidth, timeOffsetInPixels)
  }

  private drawSubsectionFromIndex(canvas: Canvas, subsectionIndex: number, subsectionWidth: number, timeOffsetInPixels: number): void {
    const from: Point = {
      x: subsectionIndex * subsectionWidth - timeOffsetInPixels,
      y: SUBSECTION_TOP_POSITION,
    }
    const to: Point = {
      x: subsectionIndex * subsectionWidth - timeOffsetInPixels,
      y: canvas.element.offsetHeight,
    }
    this.drawLine(canvas, from, to, 1)
  }

  private drawLine(canvas: Canvas, from: Point, to: Point, lineWidth: number): void {
    canvas.context.lineWidth = lineWidth
    const strokeColor: string = getComputedStyle(canvas.element).getPropertyValue('--rundown-timeline-marker-color')
    canvas.context.strokeStyle = strokeColor
    canvas.context.beginPath()
    canvas.context.moveTo(from.x, from.y)
    canvas.context.lineTo(to.x, to.y)
    canvas.context.stroke()
  }

  private drawSections(canvas: Canvas, timeOffsetInMs: number, pixelsPerSecond: number): void {
    const sectionWidth: number = pixelsPerSecond * this.secondsPerSection
    const sectionCount: number = 1 + Math.ceil(canvas.element.offsetWidth / sectionWidth)
    const timeOffsetInPixels: number = pixelsPerSecond * ((timeOffsetInMs / 1000) % this.secondsPerSection)
    for (let i = 0; i < sectionCount; i++) {
      this.drawSectionFromIndex(canvas, i, sectionWidth, timeOffsetInPixels)
    }
  }

  private drawSectionFromIndex(canvas: Canvas, sectionIndex: number, sectionWidth: number, timeOffsetInPixels: number): void {
    const from: Point = {
      x: sectionIndex * sectionWidth - timeOffsetInPixels,
      y: SECTION_TOP_POSITION,
    }
    const to: Point = {
      x: sectionIndex * sectionWidth - timeOffsetInPixels,
      y: canvas.element.offsetHeight,
    }
    this.drawLine(canvas, from, to, 2)
  }

  private drawTimestamps(canvas: Canvas, timeOffsetInMs: number, pixelsPerSecond: number): void {
    const sectionWidth: number = pixelsPerSecond * this.secondsPerSection
    const sectionCount: number = 1 + Math.ceil(canvas.element.offsetWidth / sectionWidth)
    for (let i = 0; i < sectionCount; i++) {
      this.drawTimestampFromIndex(canvas, timeOffsetInMs, pixelsPerSecond, i, sectionWidth)
    }
  }

  private drawTimestampFromIndex(canvas: Canvas, timeOffsetInMs: number, pixelsPerSecond: number, sectionIndex: number, sectionWidth: number): void {
    const x: number = sectionIndex * sectionWidth - pixelsPerSecond * ((timeOffsetInMs / 1000) % this.secondsPerSection)
    const sectionTimestampInSeconds: number = this.getSectionTimestampInSeconds(timeOffsetInMs, sectionIndex)
    const formattedTimestamp: string = this.timerPipe.transform(sectionTimestampInSeconds * 1000, 'HH?:mm:ss')
    this.drawText(canvas, formattedTimestamp, x, TEXT_MIDDLE_POSITION)
  }

  private getSectionTimestampInSeconds(timeOffsetInMs: number, sectionIndex: number): number {
    const timeInSeconds: number = timeOffsetInMs / 1000
    return timeInSeconds - (timeInSeconds % this.secondsPerSection) + sectionIndex * this.secondsPerSection
  }

  private drawText(canvas: Canvas, text: string, x: number, y: number): void {
    canvas.context.font = TEXT_STYLE
    const fillStyle: string = getComputedStyle(canvas.element).getPropertyValue('--rundown-timeline-marker-color')
    canvas.context.fillStyle = fillStyle
    canvas.context.fillText(text, x, y)
  }

  private clearCanvas(canvas: Canvas): void {
    canvas.context.clearRect(0, 0, canvas.element.offsetWidth, canvas.element.offsetHeight)
  }

  public getCanvas(canvasElement: HTMLCanvasElement): Canvas {
    const canvasContext = canvasElement.getContext('2d')
    if (!canvasContext) {
      throw new Error('Canvas Context not loaded!')
    }
    return {
      element: canvasElement,
      context: canvasContext,
    }
  }

  public updateCanvasSize(canvas: Canvas): void {
    const canvasWidth: number = canvas.element.parentElement?.offsetWidth ?? 0
    const canvasHeight: number = canvas.element.parentElement?.offsetHeight ?? 0

    canvas.element.width = canvasWidth
    canvas.element.height = canvasHeight
  }
}
