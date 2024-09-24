import { IngestEventType, RundownEventType } from './rundown-event-type'
import { Piece } from './piece'
import { TypedEvent } from '../../event-system/abstractions/event-observer.service'
import { Part } from './part'
import { BasicRundown } from './basic-rundown'
import { Segment } from './segment'
import { Rundown } from './rundown'

export interface RundownEvent extends TypedEvent {
  type: RundownEventType
  rundownId: string
}

export interface IngestEvent<Type extends IngestEventType> extends TypedEvent {
  type: Type
  rundownId: string
}

export interface PartEvent extends RundownEvent {
  segmentId: string
  partId: string
}

export interface RundownActivatedEvent extends RundownEvent {
  type: RundownEventType.ACTIVATED
}

export interface RundownRehearseEvent extends RundownEvent {
  type: RundownEventType.REHEARSE
}

export interface RundownDeactivatedEvent extends RundownEvent {
  type: RundownEventType.DEACTIVATED
}

export interface RundownResetEvent extends RundownEvent {
  type: RundownEventType.RESET
}

export interface PartTakenEvent extends PartEvent {
  type: RundownEventType.TAKEN
}

export interface AutoNextStartedEvent extends RundownEvent {
  type: RundownEventType.AUTO_NEXT_STARTED
}

export interface PartSetAsNextEvent extends PartEvent {
  type: RundownEventType.SET_NEXT
}

export interface RundownInfinitePiecesUpdatedEvent extends RundownEvent {
  type: RundownEventType.INFINITE_PIECES_UPDATED
  infinitePieces: Piece[]
}

export interface RundownPartInsertedAsOnAirEvent extends RundownEvent {
  type: RundownEventType.PART_INSERTED_AS_ON_AIR
  part: Part
}

export interface RundownPartInsertedAsNextEvent extends RundownEvent {
  type: RundownEventType.PART_INSERTED_AS_NEXT
  part: Part
}

export interface RundownPieceInsertedEvent extends PartEvent {
  type: RundownEventType.PIECE_INSERTED
  piece: Piece
}

export interface RundownPieceReplacedEvent extends PartEvent {
  type: RundownEventType.PIECE_REPLACED
  replacedPieceId: string
  newPiece: Piece
}

export interface RundownCreatedEvent extends IngestEvent<IngestEventType.RUNDOWN_CREATED> {
  rundown: Rundown
}

export interface RundownUpdatedEvent extends IngestEvent<IngestEventType.RUNDOWN_UPDATED> {
  basicRundown: BasicRundown
}

export interface RundownDeletedEvent extends IngestEvent<IngestEventType.RUNDOWN_DELETED> {}

export interface SegmentCreatedEvent extends IngestEvent<IngestEventType.SEGMENT_CREATED> {
  segment: Segment
}

export interface SegmentUpdatedEvent extends IngestEvent<IngestEventType.SEGMENT_UPDATED> {
  segment: Segment
}

export interface SegmentDeletedEvent extends IngestEvent<IngestEventType.SEGMENT_DELETED> {
  segmentId: string
}

export interface SegmentUnsyncedEvent extends IngestEvent<IngestEventType.SEGMENT_UNSYNCED> {
  unsyncedSegment: Segment
  originalSegmentId: string
}

export interface PartCreatedEvent extends IngestEvent<IngestEventType.PART_CREATED> {
  part: Part
}

export interface PartUpdatedEvent extends IngestEvent<IngestEventType.PART_UPDATED> {
  part: Part
}

export interface PartDeletedEvent extends IngestEvent<IngestEventType.PART_DELETED> {
  segmentId: string
  partId: string
}

export interface PartUnsyncedEvent extends IngestEvent<IngestEventType.PART_UNSYNCED> {
  part: Part
}

export interface BulkIngestEvent extends IngestEvent<IngestEventType.BULK_INGEST_UPDATES> {
  ingestEvents: IngestEvent<IngestEventType>[]
}
