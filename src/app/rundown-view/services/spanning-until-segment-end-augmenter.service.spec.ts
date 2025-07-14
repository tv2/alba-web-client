import { SpanningUntilSegmentEndAugmenter } from './spanning-until-segment-end-augmenter.service'
import { TestEntityFactory } from '../../test/factories/test-entity.factory'
import { Segment } from 'src/app/core/models/segment'
import { Piece } from '../../core/models/piece'
import { PieceLifespan } from '../../core/models/piece-lifespan'
import { Part } from '../../core/models/part'
import { first } from 'rxjs'

describe(SpanningUntilSegmentEndAugmenter.name, () => {
  describe(SpanningUntilSegmentEndAugmenter.prototype.augmentSegmentWithSpanningPieces.name, () => {
    describe('when the first part has a spanning piece', () => {
      it('adds the spanning piece to all subsequent parts in the segment', () => {
        const segmentId: string = 'segmentId'
        const firstPartId: string = 'firstPartId'
        const spanningPieceId: string = 'spanningPieceId'
        const spanningPiece: Piece = TestEntityFactory.createPiece({
          id: spanningPieceId,
          partId: firstPartId,
          lifespan: PieceLifespan.SPANNING_UNTIL_SEGMENT_END,
          start: 300,
        })
        const firstPart: Part = TestEntityFactory.createPart({
          segmentId,
          pieces: [spanningPiece],
        })
        const secondPart: Part = TestEntityFactory.createPart({
          id: 'secondPartId',
          segmentId,
        })
        const segment: Segment = TestEntityFactory.createSegment({
          id: segmentId,
          parts: [firstPart, secondPart],
        })
        const testee: SpanningUntilSegmentEndAugmenter = new SpanningUntilSegmentEndAugmenter()

        const result: Segment = testee.augmentSegmentWithSpanningPieces(segment)

        expect(result.parts[0].pieces).toEqual(jasmine.arrayContaining([jasmine.objectContaining({ id: spanningPieceId, start: 300 })]))
        expect(result.parts[1].pieces).toEqual(jasmine.arrayContaining([jasmine.objectContaining({ id: spanningPieceId, start: 0 })]))
      })
    })

    describe('when two spanning pieces on the same layer is in the same part', () => {
      it('uses the piece with latest start', () => {
        const segmentId: string = 'segmentId'
        const firstPartId: string = 'firstPartId'
        const firstSpanningPieceId: string = 'firstSpanningPieceId'
        const firstSpanningPiece: Piece = TestEntityFactory.createPiece({
          id: firstSpanningPieceId,
          partId: firstPartId,
          lifespan: PieceLifespan.SPANNING_UNTIL_SEGMENT_END,
          start: 20,
        })
        const secondSpanningPieceId: string = 'secondSpanningPieceId'
        const secondSpanningPiece: Piece = TestEntityFactory.createPiece({
          id: secondSpanningPieceId,
          partId: firstPartId,
          lifespan: PieceLifespan.SPANNING_UNTIL_SEGMENT_END,
          start: 10,
        })
        const firstPart: Part = TestEntityFactory.createPart({
          segmentId,
          pieces: [firstSpanningPiece, secondSpanningPiece],
        })
        const secondPart: Part = TestEntityFactory.createPart({
          id: 'secondPartId',
          segmentId,
          pieces: [],
        })
        const segment: Segment = TestEntityFactory.createSegment({
          id: segmentId,
          parts: [firstPart, secondPart],
        })
        const testee: SpanningUntilSegmentEndAugmenter = new SpanningUntilSegmentEndAugmenter()

        const result: Segment = testee.augmentSegmentWithSpanningPieces(segment)

        expect(result.parts[0].pieces).toEqual(jasmine.arrayContaining([jasmine.objectContaining({ id: firstSpanningPieceId, start: 20 })]))
        expect(result.parts[1].pieces).toEqual(jasmine.arrayContaining([jasmine.objectContaining({ id: firstSpanningPieceId, start: 0 })]))
      })
    })

    describe('when both first and second part has spanning pieces on the same layer', () => {
      it('displays the first spanning piece in the first part and the second piece in the second and subsequent parts in the segment', () => {
        const segmentId: string = 'segmentId'
        const firstPartId: string = 'firstPartId'
        const firstSpanningPieceId: string = 'firstSpanningPieceId'
        const firstSpanningPiece: Piece = TestEntityFactory.createPiece({
          id: firstSpanningPieceId,
          partId: firstPartId,
          lifespan: PieceLifespan.SPANNING_UNTIL_SEGMENT_END,
          start: 20,
        })
        const firstPart: Part = TestEntityFactory.createPart({
          segmentId,
          pieces: [firstSpanningPiece],
        })
        const secondPartId: string = 'secondPartId'
        const secondSpanningPieceId: string = 'secondSpanningPieceId'
        const secondSpanningPiece: Piece = TestEntityFactory.createPiece({
          id: secondSpanningPieceId,
          partId: secondPartId,
          lifespan: PieceLifespan.SPANNING_UNTIL_SEGMENT_END,
          start: 10,
        })
        const secondPart: Part = TestEntityFactory.createPart({
          id: secondPartId,
          segmentId,
          pieces: [secondSpanningPiece],
        })
        const segment: Segment = TestEntityFactory.createSegment({
          id: segmentId,
          parts: [firstPart, secondPart],
        })
        const testee: SpanningUntilSegmentEndAugmenter = new SpanningUntilSegmentEndAugmenter()

        const result: Segment = testee.augmentSegmentWithSpanningPieces(segment)

        expect(result.parts[0].pieces).toEqual(jasmine.arrayContaining([jasmine.objectContaining({ id: firstSpanningPieceId, start: 20 })]))
        expect(result.parts[1].pieces).toEqual(jasmine.arrayContaining([jasmine.objectContaining({ id: secondSpanningPieceId, start: 10 })]))
      })
    })

    describe('when two spanning pieces on different layers are present in the same part', () => {
      it('does something', () => {
        const segmentId: string = 'segmentId'
        const firstPartId: string = 'firstPartId'
        const firstSpanningPieceId: string = 'firstSpanningPieceId'
        const firstSpanningPiece: Piece = TestEntityFactory.createPiece({
          id: firstSpanningPieceId,
          partId: firstPartId,
          layer: 'layer-a',
          lifespan: PieceLifespan.SPANNING_UNTIL_SEGMENT_END,
          start: 20,
        })
        const secondSpanningPieceId: string = 'secondSpanningPieceId'
        const secondSpanningPiece: Piece = TestEntityFactory.createPiece({
          id: secondSpanningPieceId,
          partId: firstPartId,
          layer: 'layer-b',
          lifespan: PieceLifespan.SPANNING_UNTIL_SEGMENT_END,
          start: 10,
        })
        const firstPart: Part = TestEntityFactory.createPart({
          segmentId,
          pieces: [firstSpanningPiece, secondSpanningPiece],
        })
        const secondPart: Part = TestEntityFactory.createPart({
          id: 'secondPartId',
          segmentId,
          pieces: [],
        })
        const segment: Segment = TestEntityFactory.createSegment({
          id: segmentId,
          parts: [firstPart, secondPart],
        })
        const testee: SpanningUntilSegmentEndAugmenter = new SpanningUntilSegmentEndAugmenter()

        const result: Segment = testee.augmentSegmentWithSpanningPieces(segment)

        expect(result.parts[0].pieces).toEqual(
          jasmine.arrayContaining([jasmine.objectContaining({ id: firstSpanningPieceId, start: 20 }), jasmine.objectContaining({ id: secondSpanningPieceId, start: 10 })])
        )
        expect(result.parts[1].pieces).toEqual(
          jasmine.arrayContaining([jasmine.objectContaining({ id: firstSpanningPieceId, start: 0 }), jasmine.objectContaining({ id: secondSpanningPieceId, start: 0 })])
        )
      })
    })
  })
})
