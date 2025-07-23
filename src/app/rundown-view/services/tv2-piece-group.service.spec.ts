import { Tv2PieceGroupService } from './tv2-piece-group.service'
import { Tv2OutputLayer } from '../../core/models/tv2-output-layer'
import { TestEntityFactory } from '../../test/factories/test-entity.factory'
import { PlayoutContentType } from '../../core/enums/playout-content-type'
import { Piece } from '../../core/models/piece'

describe(Tv2PieceGroupService.name, () => {
  describe(Tv2PieceGroupService.prototype.mergePiecesByStartOffset.name, () => {
    it('does not produce piece when no piece given', () => {
      const pieces: Piece[] = []

      const testee: Tv2PieceGroupService = createTestee()
      const result: Piece[] = testee.mergePiecesByStartOffset(pieces)

      const expected: Piece[] = []

      expect(result).toEqual(expected)
    })

    it('does not alter piece given a single piece', () => {
      const pieces: Piece[] = [
        TestEntityFactory.createPiece({
          name: 'pieceName',
          start: 123,
        }),
      ]

      const testee: Tv2PieceGroupService = createTestee()
      const result: Piece[] = testee.mergePiecesByStartOffset(pieces)

      const expected: Piece[] = [
        TestEntityFactory.createPiece({
          name: 'pieceName',
          start: 123,
        }),
      ]

      expect(result).toEqual(expected)
    })

    it('returns single merged piece from two pieces with same start', () => {
      const pieces: Piece[] = [
        TestEntityFactory.createPiece({
          name: 'pieceOneName',
          start: 123,
        }),
        TestEntityFactory.createPiece({
          name: 'pieceTwoName',
          start: 123,
        }),
      ]

      const testee: Tv2PieceGroupService = createTestee()
      const result: Piece[] = testee.mergePiecesByStartOffset(pieces)

      const expected: Piece[] = [
        TestEntityFactory.createPiece({
          name: 'pieceOneName, pieceTwoName',
          start: 123,
        }),
      ]

      expect(result).toEqual(expected)
    })

    it('does not merge pieces when there is no piece start match', () => {
      const pieces: Piece[] = [
        TestEntityFactory.createPiece({
          name: 'pieceOneName',
          start: 123,
        }),
        TestEntityFactory.createPiece({
          name: 'pieceTwoName',
          start: 234,
        }),
      ]

      const testee: Tv2PieceGroupService = createTestee()
      const result: Piece[] = testee.mergePiecesByStartOffset(pieces)

      const expected: Piece[] = [
        TestEntityFactory.createPiece({
          name: 'pieceOneName',
          start: 123,
        }),
        TestEntityFactory.createPiece({
          name: 'pieceTwoName',
          start: 234,
        }),
      ]

      expect(result).toEqual(expected)
    })
  })

  describe(Tv2PieceGroupService.prototype.groupByOutputLayer.name, () => {
    it('returns no layers when no layers are given', () => {
      const pieces: Piece[] = []
      const testee: Tv2PieceGroupService = createTestee()

      const result: Record<Tv2OutputLayer, Piece[]> = testee.groupByOutputLayer(pieces)

      expect(result).toEqual({} as Record<Tv2OutputLayer, Piece[]>)
    })

    it('returns a single layer for PGM with one piece if given a piece on PGM', () => {
      const pieces: Piece[] = [createTv2Piece(Tv2OutputLayer.PROGRAM)]
      const testee: Tv2PieceGroupService = createTestee()

      const result: Record<Tv2OutputLayer, Piece[]> = testee.groupByOutputLayer(pieces)

      expect(result[Tv2OutputLayer.PROGRAM]).toEqual(pieces)
    })

    it('returns a single layer for PGM with two pieces if given two piece on PGM', () => {
      const pieces: Piece[] = [createTv2Piece(Tv2OutputLayer.PROGRAM), createTv2Piece(Tv2OutputLayer.PROGRAM)]
      const testee: Tv2PieceGroupService = createTestee()

      const result: Record<Tv2OutputLayer, Piece[]> = testee.groupByOutputLayer(pieces)

      expect(result[Tv2OutputLayer.PROGRAM]).toEqual(pieces)
    })

    it('returns layers for PGM and OVERLAY with each one piece if given a piece for PGM and one for OVERLAY', () => {
      const pieces: Piece[] = [createTv2Piece(Tv2OutputLayer.PROGRAM), createTv2Piece(Tv2OutputLayer.OVERLAY)]
      const testee: Tv2PieceGroupService = createTestee()

      const result: Record<Tv2OutputLayer, Piece[]> = testee.groupByOutputLayer(pieces)

      expect(result[Tv2OutputLayer.PROGRAM]).toEqual([pieces[0]])
      expect(result[Tv2OutputLayer.OVERLAY]).toEqual([pieces[1]])
    })
  })
})

function createTestee(): Tv2PieceGroupService {
  return new Tv2PieceGroupService()
}

function createTv2Piece(outputLayer: Tv2OutputLayer, playoutContentType: PlayoutContentType = PlayoutContentType.UNKNOWN): Piece {
  return TestEntityFactory.createPiece({ metadata: { playoutContent: { type: playoutContentType }, outputLayer } })
}
