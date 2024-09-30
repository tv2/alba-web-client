import { Injectable } from '@angular/core'
import {
  AutoNextStartedEvent,
  BulkIngestEvent,
  PartCreatedEvent,
  PartDeletedEvent,
  PartSetAsNextEvent,
  PartTakenEvent,
  PartUnsyncedEvent,
  PartUpdatedEvent,
  RundownActivatedEvent,
  RundownCreatedEvent,
  RundownDeactivatedEvent,
  RundownDeletedEvent,
  RundownInfinitePiecesUpdatedEvent,
  RundownPartInsertedAsNextEvent,
  RundownPartInsertedAsOnAirEvent,
  RundownPieceInsertedEvent,
  RundownPieceReplacedEvent,
  RundownRehearseEvent,
  RundownResetEvent,
  RundownUpdatedEvent,
  SegmentCreatedEvent,
  SegmentDeletedEvent,
  SegmentUnsyncedEvent,
  SegmentUpdatedEvent,
} from '../models/rundown-event'

@Injectable()
export abstract class RundownEventParser {
  public abstract parseRundownActivatedEvent(event: unknown): RundownActivatedEvent

  public abstract parseRundownRehearseEvent(event: unknown): RundownRehearseEvent

  public abstract parseRundownDeactivatedEvent(event: unknown): RundownDeactivatedEvent

  public abstract parseRundownResetEvent(event: unknown): RundownResetEvent

  public abstract parseTakenEvent(event: unknown): PartTakenEvent

  public abstract parseSetNextEvent(event: unknown): PartSetAsNextEvent

  public abstract parseAutoNextStartedEvent(event: unknown): AutoNextStartedEvent

  public abstract parseInfinitePiecesUpdatedEvent(event: unknown): RundownInfinitePiecesUpdatedEvent

  public abstract parsePartInsertedAsOnAirEvent(event: unknown): RundownPartInsertedAsOnAirEvent

  public abstract parsePartInsertedAsNextEvent(event: unknown): RundownPartInsertedAsNextEvent

  public abstract parsePieceInsertedEvent(event: unknown): RundownPieceInsertedEvent

  public abstract parsePieceReplacedEvent(event: unknown): RundownPieceReplacedEvent

  public abstract parseRundownCreatedEvent(event: unknown): RundownCreatedEvent

  public abstract parseRundownUpdatedEvent(event: unknown): RundownUpdatedEvent

  public abstract parseRundownDeletedEvent(event: unknown): RundownDeletedEvent

  public abstract parseSegmentCreatedEvent(event: unknown): SegmentCreatedEvent

  public abstract parseSegmentUpdatedEvent(event: unknown): SegmentUpdatedEvent

  public abstract parseSegmentDeletedEvent(event: unknown): SegmentDeletedEvent

  public abstract parseSegmentUnsyncedEvent(event: unknown): SegmentUnsyncedEvent

  public abstract parsePartCreatedEvent(event: unknown): PartCreatedEvent

  public abstract parsePartUpdatedEvent(event: unknown): PartUpdatedEvent

  public abstract parsePartDeletedEvent(event: unknown): PartDeletedEvent

  public abstract parsePartUnsyncedEvent(event: unknown): PartUnsyncedEvent

  public abstract parseBulkIngestEvent(event: unknown): BulkIngestEvent
}
