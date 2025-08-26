import { Rundown } from '../../models/rundown'
import { SegmentEntityService } from './segment-entity.service'
import { Segment } from '../../models/segment'
import { RundownCursor } from '../../models/rundown-cursor'
import { Injectable } from '@angular/core'
import { Piece } from '../../models/piece'
import { Part } from '../../models/part'
import { BasicRundown } from '../../models/basic-rundown'
import { RundownMode } from '../../enums/rundown-mode'
import { Tv2OutputLayer } from '../../models/tv2-output-layer'
import { PlayoutContentType } from '../../enums/playout-content-type'

@Injectable()
export class RundownEntityService {
  constructor(private readonly segmentEntityService: SegmentEntityService) {}

  public activate(rundown: Rundown): Rundown {
    const rundownState: Rundown = rundown.mode === RundownMode.REHEARSAL ? rundown : this.reset(rundown)
    return {
      ...rundownState,
      mode: RundownMode.ACTIVE,
    }
  }

  public rehearse(rundown: Rundown): Rundown {
    const resetRundown: Rundown = this.reset(rundown)
    return {
      ...resetRundown,
      mode: RundownMode.REHEARSAL,
    }
  }

  private reset(rundown: Rundown): Rundown {
    return {
      ...rundown,
      infinitePieces: [],
      segments: rundown.segments.filter(segment => !segment.isUnsynced).map(segment => this.segmentEntityService.reset(segment)),
    }
  }

  public deactivate(rundown: Rundown, deactivatedAt: number): Rundown {
    return this.reset({
      ...rundown,
      mode: RundownMode.INACTIVE,
      segments: this.unmarkSegmentsSetAsNext(this.takeAllSegmentsOffAir(rundown, deactivatedAt)),
      infinitePieces: [],
    })
  }

  private takeAllSegmentsOffAir(rundown: Rundown, takenOffAirAt: number): Segment[] {
    return rundown.segments.map(segment => this.segmentEntityService.takeOffAir(segment, takenOffAirAt))
  }

  public takeNext(rundown: Rundown, rundownCursor: RundownCursor, putOnAirAt: number): Rundown {
    const segmentsPossiblyWithoutSegmentOnAir: Segment[] = this.takeOnAirSegmentsOffAirIfNotNext(rundown.segments, putOnAirAt, rundownCursor)
    return {
      ...rundown,
      segments: this.putSegmentOnAir(segmentsPossiblyWithoutSegmentOnAir, rundownCursor, putOnAirAt),
    }
  }

  private takeOnAirSegmentsOffAirIfNotNext(segments: Readonly<Segment[]>, takenOffAirAt: number, nextCursor: RundownCursor): Segment[] {
    return segments.map(segment => (segment.isOnAir && segment.id !== nextCursor.segmentId ? this.segmentEntityService.takeOffAir(segment, takenOffAirAt) : segment))
  }

  private putSegmentOnAir(segments: Segment[], rundownCursor: RundownCursor, takenAt: number): Segment[] {
    return segments.map(segment => {
      if (segment.id !== rundownCursor.segmentId) {
        return segment
      }
      return this.segmentEntityService.putOnAir(segment, rundownCursor.partId, takenAt)
    })
  }

  public setNext(rundown: Rundown, rundownCursor: RundownCursor): Rundown {
    const nextPart: Part | undefined = rundown.segments.find(segment => segment.isNext)?.parts.find(part => part.isNext)
    if (nextPart?.id === rundownCursor.partId) {
      return rundown
    }
    const segmentsWithNextSegmentPossiblyReset: Segment[] = this.resetSegmentIfOffAir(rundown.segments, rundownCursor.segmentId)
    const segmentsWithoutUnplannedUnplayedParts: Segment[] = segmentsWithNextSegmentPossiblyReset.map(segment =>
      segment.isNext ? this.segmentEntityService.removeUnplannedUnplayedPartsAndPiecesExceptNextPart(segment) : segment
    )
    return {
      ...rundown,
      segments: this.setSegmentAsNext(this.unmarkSegmentsSetAsNext(segmentsWithoutUnplannedUnplayedParts), rundownCursor),
    }
  }

  private resetSegmentIfOffAir(segments: Readonly<Segment[]>, segmentId: string): Segment[] {
    return segments.map(segment => (segment.id === segmentId && !segment.isOnAir ? this.segmentEntityService.reset(segment) : segment))
  }

  private unmarkSegmentsSetAsNext(segments: Segment[]): Segment[] {
    return segments.map(segment => (segment.isNext ? this.segmentEntityService.unmarkSegmentAsNext(segment) : segment))
  }

  private setSegmentAsNext(segments: Segment[], rundownCursor: RundownCursor): Segment[] {
    return segments.map(segment => (segment.id === rundownCursor.segmentId ? this.segmentEntityService.setAsNextSegment(segment, rundownCursor.partId) : segment))
  }

  public updateInfinitePieces(rundown: Rundown, infinitePieces: Piece[]): Rundown {
    return {
      ...rundown,
      infinitePieces: [...infinitePieces],
    }
  }

  public insertPartAsOnAir(rundown: Rundown, part: Part, insertedAt: number): Rundown {
    return {
      ...rundown,
      segments: rundown.segments.map(segment => (segment.id === part.segmentId ? this.segmentEntityService.insertPartAsOnAir(segment, part, insertedAt) : segment)),
    }
  }

  public insertPartAsNext(rundown: Rundown, part: Part): Rundown {
    return {
      ...rundown,
      segments: rundown.segments
        .map(segment => (segment.isNext ? this.segmentEntityService.unmarkSegmentAsNext(segment) : segment))
        .map(segment => (segment.id === part.segmentId ? this.segmentEntityService.insertPartAsNext(segment, part) : segment)),
    }
  }

  public insertPiece(rundown: Rundown, rundownCursor: RundownCursor, piece: Piece): Rundown {
    return {
      ...rundown,
      segments: rundown.segments.map(segment => (segment.id === rundownCursor.segmentId ? this.segmentEntityService.insertPiece(segment, rundownCursor.partId, piece) : segment)),
    }
  }

  public replacePiece(rundown: Rundown, rundownCursor: RundownCursor, replacedPieceId: string, newPiece: Piece): Rundown {
    return {
      ...rundown,
      segments: rundown.segments.map(segment => (segment.id === rundownCursor.segmentId ? this.segmentEntityService.replacePiece(segment, rundownCursor.partId, replacedPieceId, newPiece) : segment)),
      infinitePieces: rundown.infinitePieces.map(infinitePiece => (infinitePiece.id == replacedPieceId ? newPiece : infinitePiece)),
    }
  }

  public updateRundownFromBasicRundown(rundown: Rundown, basicRundown: BasicRundown): Rundown {
    return {
      ...rundown,
      ...basicRundown,
    }
  }

  public insertSegmentInRundown(rundown: Rundown, segment: Segment): Rundown {
    return {
      ...rundown,
      segments: [...rundown.segments, segment].sort((a, b) => a.rank - b.rank),
    }
  }

  public updateSegmentInRundown(rundown: Rundown, updatedSegment: Segment): Rundown {
    return {
      ...rundown,
      segments: rundown.segments.map(segment => (segment.id !== updatedSegment.id ? segment : updatedSegment)).sort((a, b) => a.rank - b.rank),
    }
  }

  public removeSegmentFromRundown(rundown: Rundown, segmentId: string): Rundown {
    return {
      ...rundown,
      segments: rundown.segments.filter(segment => segment.id !== segmentId),
    }
  }

  public unsyncSegmentInRundown(rundown: Rundown, unsyncdSegment: Segment, originalSegmentId: string): Rundown {
    return this.insertSegmentInRundown(this.removeSegmentFromRundown(rundown, originalSegmentId), unsyncdSegment)
  }

  public insertPartInSegment(rundown: Rundown, part: Part): Rundown {
    if (part.isNext) {
      return this.insertPartAsNext(rundown, part)
    }

    return {
      ...rundown,
      segments: rundown.segments.map(segment =>
        segment.id !== part.segmentId
          ? segment
          : {
              ...segment,
              parts: [...segment.parts, part].sort((a, b) => a.rank - b.rank),
            }
      ),
    }
  }

  public updatePartInSegment(rundown: Rundown, updatedPart: Part): Rundown {
    return {
      ...rundown,
      segments: rundown.segments.map(segment =>
        segment.id !== updatedPart.segmentId
          ? segment
          : {
              ...segment,
              parts: segment.parts.map(part => (part.id !== updatedPart.id ? part : updatedPart)).sort((a, b) => a.rank - b.rank),
            }
      ),
    }
  }

  public removePartFromSegment(rundown: Rundown, segmentId: string, partId: string): Rundown {
    return {
      ...rundown,
      segments: rundown.segments.map(segment =>
        segment.id !== segmentId
          ? segment
          : {
              ...segment,
              parts: segment.parts.filter(part => part.id !== partId),
            }
      ),
    }
  }

  public unsyncPartInSegment(rundown: Rundown, unsyncedPart: Part, originalPartId: string): Rundown {
    return this.insertPartInSegment(this.removePartFromSegment(rundown, unsyncedPart.segmentId, originalPartId), unsyncedPart)
  }

  public getActiveVideoClipPiece(rundown: Rundown): Piece | undefined {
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
      return onAirVideoClipPiece
    }

    const auxiliaryVideoClipPiece: Piece | undefined = this.findVideoClipPieceOnOutputLayer(rundown.infinitePieces, Tv2OutputLayer.AUXILIARY)
    if (auxiliaryVideoClipPiece) {
      return auxiliaryVideoClipPiece
    }

    return
  }

  private findVideoClipPieceOnOutputLayer(pieces: Piece[], outputLayer: Tv2OutputLayer): Piece | undefined {
    return pieces.find(piece => piece.metadata?.outputLayer === outputLayer && piece.metadata.playoutContent.type === PlayoutContentType.VIDEO_CLIP)
  }
}
