import { RundownTimingType } from '../enums/rundown-timing-type'
import { Rundown } from '../models/rundown'
import { Segment } from '../models/segment'
import { PartEntityService } from './models/part-entity.service'
import { Part } from '../models/part'
import { Injectable } from '@angular/core'
import { MediaStateService } from '../../shared/services/media-state.service'
import { Media } from '../../shared/services/media'
import { Piece } from '../models/piece'
import { Tv2OutputLayer } from '../models/tv2-output-layer'
import { PlayoutContentType } from '../enums/playout-content-type'

const VIDEO_CLIP_DURATION_CUT_OFF_IN_MS: number = 5000 // This is a hardcoded value decided by TV2 to subtract from the remaining duration of video clips.

@Injectable()
export class RundownTimingService {
  constructor(
    private readonly partEntityService: PartEntityService,
    private readonly mediaStateService: MediaStateService
  ) {}

  public getExpectedDurationInMsForSegments(rundown: Rundown): Record<string, number> {
    return Object.fromEntries(rundown.segments.map(segment => [segment.id, this.getExpectedDurationInMsForSegment(segment)]))
  }

  public getExpectedDurationInMsForSegment(segment: Segment): number {
    if (segment.isUntimed) {
      return 0
    }
    return segment.expectedDurationInMs ?? segment.parts.reduce((sumOfExpectedDurationsInMsForParts: number, part: Part) => sumOfExpectedDurationsInMsForParts + (part.expectedDuration ?? 0), 0)
  }

  public getExpectedDurationInMsForRundown(rundown: Rundown, expectedDurationsInMsForSegments: Record<string, number>): number {
    return rundown.timing.expectedDurationInMs ?? rundown.segments.reduce((segmentDurationInMsSum, segment) => segmentDurationInMsSum + (expectedDurationsInMsForSegments[segment.id] ?? 0), 0)
  }

  public getExpectedStartEpochTimeForRundown(rundown: Rundown, expectedDurationInMs: number, currentEpochTime: number): number {
    switch (rundown.timing.type) {
      case RundownTimingType.FORWARD:
        return rundown.timing.expectedStartEpochTime
      case RundownTimingType.BACKWARD:
        return rundown.timing.expectedStartEpochTime ?? rundown.timing.expectedEndEpochTime - expectedDurationInMs
      default:
        // TODO: We should set on the rundown when it is activated, in order to show correct start time for unscheduled rundowns.
        return currentEpochTime
    }
  }

  public getExpectedEndEpochTimeForRundown(rundown: Rundown, expectedDurationInMsForRundown: number, remainingDurationInMsForRundown: number, currentEpochTime: number): number {
    switch (rundown.timing.type) {
      case RundownTimingType.BACKWARD:
        return rundown.timing.expectedEndEpochTime
      case RundownTimingType.FORWARD:
        return rundown.timing.expectedEndEpochTime ?? rundown.timing.expectedStartEpochTime + expectedDurationInMsForRundown
      default:
        return currentEpochTime + remainingDurationInMsForRundown
    }
  }

  public getPlayedDurationInMsForOnAirPart(rundown: Rundown, currentEpochTime: number): number {
    const onAirSegment: Segment | undefined = rundown.segments.find(segment => segment.isOnAir)
    if (!onAirSegment || onAirSegment.isUntimed) {
      return 0
    }
    const onAirPart: Part | undefined = onAirSegment.parts.find(part => part.isOnAir)
    if (!onAirPart || onAirPart.isUntimed) {
      return 0
    }
    return this.partEntityService.getPlayedDuration(onAirPart, currentEpochTime)
  }

  public getPlayedDurationInMsForOnAirSegment(rundown: Rundown, currentEpochTime: number): number {
    const onAirSegment: Segment | undefined = rundown.segments.find(segment => segment.isOnAir)
    if (!onAirSegment) {
      return 0
    }
    const onAirPartIndex: number = onAirSegment.parts.findIndex(part => part.isOnAir)
    if (onAirPartIndex < 0) {
      return 0
    }
    const onAirPart: Part = onAirSegment.parts[onAirPartIndex]
    const playedDurationInMsForOnAirPart: number = this.partEntityService.getPlayedDuration(onAirPart, currentEpochTime)
    const playedDurationInMsForPastPartsInSegment: number = onAirSegment.parts
      .slice(0, onAirPartIndex)
      .reduce((sumOfPartDurationsInMs, part) => sumOfPartDurationsInMs + this.partEntityService.getDuration(part, currentEpochTime), 0)
    return playedDurationInMsForPastPartsInSegment + playedDurationInMsForOnAirPart
  }

  public getDurationInMsSpentInOnAirSegment(rundown: Rundown, currentEpochTime: number): number {
    const onAirSegment: Segment | undefined = rundown.segments.find(segment => segment.isOnAir)
    if (!onAirSegment?.executedAtEpochTime) {
      return 0
    }
    return currentEpochTime - onAirSegment.executedAtEpochTime
  }

  public getRemainingDurationInMsForRundown(rundown: Rundown, expectedDurationsInMsForSegments: Record<string, number>, playedDurationInMsForOnAirSegment: number): number {
    const remainingDurationInMsForOnAirSegment: number = this.getRemainingDurationInMsForOnAirSegment(rundown, expectedDurationsInMsForSegments, playedDurationInMsForOnAirSegment)
    const remainingDurationInMsFromSegmentMarkedAsNext: number = this.getRemainingDurationInMsFromSegmentMarkedAsNext(rundown, expectedDurationsInMsForSegments)
    return remainingDurationInMsForOnAirSegment + remainingDurationInMsFromSegmentMarkedAsNext
  }

  private getRemainingDurationInMsForOnAirSegment(rundown: Rundown, expectedDurationsInMsForSegments: Record<string, number>, playedDurationInMsForOnAirSegment: number): number {
    const onAirSegment: Segment | undefined = rundown.segments.find(segment => segment.isOnAir && !segment.isUntimed)
    if (!onAirSegment) {
      return 0
    }
    const expectedDurationForOnAirSegment: number = expectedDurationsInMsForSegments[onAirSegment.id] ?? 0
    return Math.max(0, expectedDurationForOnAirSegment - playedDurationInMsForOnAirSegment)
  }

  private getRemainingDurationInMsFromSegmentMarkedAsNext(rundown: Rundown, expectedDurationsInMsForSegments: Record<string, number>): number {
    const nextSegmentIndex: number = rundown.segments.findIndex(segment => segment.isNext)
    if (nextSegmentIndex < 0) {
      return 0
    }
    return rundown.segments
      .slice(nextSegmentIndex)
      .filter(segment => !segment.isOnAir)
      .reduce((sumOfExpectedDurationsInMs, segment) => sumOfExpectedDurationsInMs + expectedDurationsInMsForSegments[segment.id] ?? 0, 0)
  }

  public getStartOffsetsInMsFromNextCursorForSegments(rundown: Rundown, expectedDurationsInMsForSegments: Record<string, number>): Record<string, number> {
    const nextSegmentIndex: number = rundown.segments.findIndex(segment => segment.isNext)
    const futureSegments: Readonly<Segment[]> = nextSegmentIndex < 0 ? rundown.segments : rundown.segments.slice(nextSegmentIndex).filter(segment => !segment.isOnAir)

    let accumulatedStartOffsetInMs: number = 0
    const startOffsetsInMsForFutureSegments: Record<string, number> = {}
    futureSegments.forEach(segment => {
      startOffsetsInMsForFutureSegments[segment.id] = accumulatedStartOffsetInMs
      accumulatedStartOffsetInMs += expectedDurationsInMsForSegments[segment.id] ?? 0
    })
    return startOffsetsInMsForFutureSegments
  }

  public getRemainingDurationOfActiveMedia(rundown: Rundown, currentEpochTime: number): number | undefined {
    const onAirSegment: Segment | undefined = rundown.segments.find(segment => segment.isOnAir)
    if (!onAirSegment) {
      return
    }

    const onAirPart: Part | undefined = onAirSegment.parts.find(part => part.isOnAir)
    if (!onAirPart) {
      return
    }

    const onAirVideoClipPiece: Piece | undefined = this.findVideoClipPieceOnOutputLayer(onAirPart.pieces, Tv2OutputLayer.PROGRAM)
    if (onAirVideoClipPiece) {
      return this.getRemainingDurationOfMediaFromPiece(onAirVideoClipPiece, currentEpochTime)
    }

    const auxiliaryVideoClipPiece: Piece | undefined = this.findVideoClipPieceOnOutputLayer(rundown.infinitePieces, Tv2OutputLayer.AUXILIARY)
    if (auxiliaryVideoClipPiece) {
      return this.getRemainingDurationOfMediaFromPiece(auxiliaryVideoClipPiece, currentEpochTime)
    }

    return
  }

  private findVideoClipPieceOnOutputLayer(pieces: Piece[], outputLayer: Tv2OutputLayer): Piece | undefined {
    return pieces.find(piece => piece.metadata?.outputLayer === outputLayer && piece.metadata.playoutContent.type === PlayoutContentType.VIDEO_CLIP)
  }

  private getRemainingDurationOfMediaFromPiece(piece: Piece, currentEpochTime: number): number {
    const media: Media | undefined = this.mediaStateService.getMedia(piece?.metadata?.sourceName + '')
    const timeElapsedSinceExecutionOfPiece: number = currentEpochTime - (piece?.executedAt ?? 0)
    const remainingDurationOfMedia: number = (media?.duration ?? 0) - timeElapsedSinceExecutionOfPiece - VIDEO_CLIP_DURATION_CUT_OFF_IN_MS
    return Math.max(remainingDurationOfMedia, 0)
  }
}
