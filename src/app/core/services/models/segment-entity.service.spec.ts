import { SegmentEntityService } from './segment-entity.service'
import { TestEntityFactory } from '../../../test/factories/test-entity.factory'
import { Segment } from '../../models/segment'
import { PartEntityService } from './part-entity.service'
import { anyNumber, spy, verify } from '@typestrong/ts-mockito'
import { Part } from '../../models/part'
import { PieceEntityService } from './piece-entity.service'

describe(SegmentEntityService.name, () => {
  describe(SegmentEntityService.prototype.putOnAir.name, () => {
    describe('when given an off-air segment', () => {
      it('marks segment as on-air', () => {
        const segment: Segment = TestEntityFactory.createSegment()
        const partId: string = 'part-id'
        const testee: SegmentEntityService = createTestee()

        const result: Segment = testee.putOnAir(segment, partId, Date.now())

        expect(segment.isOnAir).toBeFalse()
        expect(result.isOnAir).toBeTrue()
      })

      it('marks part as on-air', () => {
        const partId: string = 'part2'
        const parts: Part[] = [TestEntityFactory.createPart({ id: 'part1' }), TestEntityFactory.createPart({ id: partId }), TestEntityFactory.createPart({ id: 'part3' })]
        const segment: Segment = TestEntityFactory.createSegment({ parts })
        const partEntityService: PartEntityService = createPartEntityService()
        const partEntityServiceSpy: PartEntityService = spy(partEntityService)
        const testee: SegmentEntityService = createTestee(partEntityService)
        const timestamp: number = Date.now()

        testee.putOnAir(segment, partId, timestamp)

        verify(partEntityServiceSpy.putOnAir(parts[1], timestamp)).once()
      })
    })
  })

  describe(SegmentEntityService.prototype.takeOffAir.name, () => {
    describe('when given an on-air segment', () => {
      it('marks segment as off-air', () => {
        const segment: Segment = TestEntityFactory.createSegment({ isOnAir: true })
        const testee: SegmentEntityService = createTestee()

        const result: Segment = testee.takeOffAir(segment, Date.now())

        expect(segment.isOnAir).toBeTrue()
        expect(result.isOnAir).toBeFalse()
      })

      it('marks on-air part as off-air', () => {
        const parts: Part[] = [TestEntityFactory.createPart({ id: 'part1' }), TestEntityFactory.createPart({ id: 'part2', isOnAir: true }), TestEntityFactory.createPart({ id: 'part3' })]
        const segment: Segment = TestEntityFactory.createSegment({ isOnAir: true, parts })
        const partEntityService: PartEntityService = createPartEntityService()
        const partEntityServiceSpy: PartEntityService = spy(partEntityService)
        const testee: SegmentEntityService = createTestee(partEntityService)
        const timestamp: number = Date.now()

        testee.takeOffAir(segment, timestamp)

        verify(partEntityServiceSpy.takeOffAir(parts[1], timestamp)).once()
      })
    })
  })

  describe(SegmentEntityService.prototype.setAsNextSegment.name, () => {
    it('marks segment as next', () => {
      const segment: Segment = TestEntityFactory.createSegment()
      const partId: string = 'part-id'
      const testee: SegmentEntityService = createTestee()

      const result: Segment = testee.setAsNextSegment(segment, partId)

      expect(segment.isNext).toBeFalse()
      expect(result.isNext).toBeTrue()
    })

    it('marks part as next', () => {
      const partId: string = 'part2'
      const parts: Part[] = [TestEntityFactory.createPart({ id: 'part1' }), TestEntityFactory.createPart({ id: partId }), TestEntityFactory.createPart({ id: 'part3' })]
      const segment: Segment = TestEntityFactory.createSegment({ parts })
      const partEntityService: PartEntityService = createPartEntityService()
      const partEntityServiceSpy: PartEntityService = spy(partEntityService)
      const testee: SegmentEntityService = createTestee(partEntityService)

      testee.setAsNextSegment(segment, partId)

      verify(partEntityServiceSpy.setAsNextPart(parts[1])).once()
    })
  })

  describe(SegmentEntityService.prototype.unmarkSegmentAsNext.name, () => {
    it('unmarks segment as next', () => {
      const segment: Segment = TestEntityFactory.createSegment({ isNext: true })
      const testee: SegmentEntityService = createTestee()

      const result: Segment = testee.unmarkSegmentAsNext(segment)

      expect(segment.isNext).toBeTrue()
      expect(result.isNext).toBeFalse()
    })

    it('unmarks part as next', () => {
      const parts: Part[] = [TestEntityFactory.createPart({ id: 'part1' }), TestEntityFactory.createPart({ id: 'part2', isNext: true }), TestEntityFactory.createPart({ id: 'part3' })]
      const segment: Segment = TestEntityFactory.createSegment({ parts })
      const partEntityService: PartEntityService = createPartEntityService()
      const partEntityServiceSpy: PartEntityService = spy(partEntityService)
      const testee: SegmentEntityService = createTestee(partEntityService)

      testee.unmarkSegmentAsNext(segment)

      verify(partEntityServiceSpy.unmarkPartAsNext(parts[1])).once()
    })
  })

  describe(SegmentEntityService.prototype.reset.name, () => {
    it('resets all parts', () => {
      const parts: Part[] = [TestEntityFactory.createPart(), TestEntityFactory.createPart(), TestEntityFactory.createPart()]
      const segment: Segment = TestEntityFactory.createSegment({ parts })
      const partEntityService: PartEntityService = createPartEntityService()
      const partEntityServiceSpy: PartEntityService = spy(partEntityService)
      const testee: SegmentEntityService = createTestee(partEntityService)

      testee.reset(segment)

      parts.forEach(part => verify(partEntityServiceSpy.reset(part)).once())
    })
  })

  describe(SegmentEntityService.prototype.insertPartAsOnAir.name, () => {
    describe('when a planned part is on air', () => {
      describe('when the planned on-air part is the last in segment', () => {
        it('inserts the part as on-air after the planned on-air part', () => {
          const plannedOnAirPart: Part = TestEntityFactory.createPart({ isOnAir: true, isPlanned: true })
          const newPart: Part = TestEntityFactory.createPart({ isPlanned: false })
          const segment: Segment = TestEntityFactory.createSegment({ parts: [plannedOnAirPart] })
          const testee: SegmentEntityService = createTestee()

          const result: Segment = testee.insertPartAsOnAir(segment, newPart, Date.now())

          expect(result.parts[1]).toEqual(newPart)
        })

        it('takes the planned on-air part off-air', () => {
          const plannedOnAirPart: Part = TestEntityFactory.createPart({ isOnAir: true, isPlanned: true })
          const newPart: Part = TestEntityFactory.createPart({ isPlanned: false })
          const segment: Segment = TestEntityFactory.createSegment({ parts: [plannedOnAirPart] })

          const partEntityService: PartEntityService = createPartEntityService()
          const partEntityServiceSpy: PartEntityService = spy(partEntityService)
          const testee: SegmentEntityService = createTestee(partEntityService)

          testee.insertPartAsOnAir(segment, newPart, Date.now())

          verify(partEntityServiceSpy.takeOffAir(plannedOnAirPart, anyNumber())).once()
        })
      })

      describe('when the planned on-air part is succeeded by another part', () => {
        it('inserts the part as on-air after the planned on-air part', () => {
          const plannedOnAirPart: Part = TestEntityFactory.createPart({ isOnAir: true, isPlanned: true })
          const newPart: Part = TestEntityFactory.createPart({ isPlanned: false })
          const anotherPart: Part = TestEntityFactory.createPart()
          const segment: Segment = TestEntityFactory.createSegment({ parts: [plannedOnAirPart, anotherPart] })
          const testee: SegmentEntityService = createTestee()

          const result: Segment = testee.insertPartAsOnAir(segment, newPart, Date.now())

          expect(result.parts[1]).toEqual(newPart)
        })

        it('takes the planned on-air part off-air', () => {
          const plannedOnAirPart: Part = TestEntityFactory.createPart({ isOnAir: true, isPlanned: true })
          const newPart: Part = TestEntityFactory.createPart({ isPlanned: false })
          const anotherPart: Part = TestEntityFactory.createPart()
          const segment: Segment = TestEntityFactory.createSegment({ parts: [plannedOnAirPart, anotherPart] })
          const partEntityService: PartEntityService = createPartEntityService()
          const partEntityServiceSpy: PartEntityService = spy(partEntityService)
          const testee: SegmentEntityService = createTestee(partEntityService)

          testee.insertPartAsOnAir(segment, newPart, Date.now())

          verify(partEntityServiceSpy.takeOffAir(plannedOnAirPart, anyNumber())).once()
        })
      })

      describe('when on air part is unsynced', () => {
        it('removes the unsynced on air part', () => {
          const unsyncedOnAirPart: Part = TestEntityFactory.createPart({ id: 'unsynced-on-air-part-id', isOnAir: true, isPlanned: true, isUnsynced: true })
          const newPart: Part = TestEntityFactory.createPart({ id: 'new-part-id', isPlanned: false })
          const anotherPart: Part = TestEntityFactory.createPart()
          const segment: Segment = TestEntityFactory.createSegment({ parts: [unsyncedOnAirPart, anotherPart] })
          const testee: SegmentEntityService = createTestee()

          const result: Segment = testee.insertPartAsOnAir(segment, newPart, Date.now())

          expect(result.parts.find(part => part.id === unsyncedOnAirPart.id)).toBeUndefined()
        })
      })
    })

    describe('when an unplanned part is on air', () => {
      describe('when the unplanned on-air part is the last in segment', () => {
        it('inserts the part as on-air after the unplanned on-air part', () => {
          const unplannedOnAirPart: Part = TestEntityFactory.createPart({ isOnAir: true, isPlanned: false })
          const newPart: Part = TestEntityFactory.createPart({ isPlanned: false })
          const segment: Segment = TestEntityFactory.createSegment({ parts: [unplannedOnAirPart] })
          const testee: SegmentEntityService = createTestee()

          const result: Segment = testee.insertPartAsOnAir(segment, newPart, Date.now())

          expect(result.parts[1]).toEqual(newPart)
        })

        it('takes the unplanned on-air part off-air', () => {
          const unplannedOnAirPart: Part = TestEntityFactory.createPart({ isOnAir: true, isPlanned: false })
          const newPart: Part = TestEntityFactory.createPart({ isPlanned: false })
          const segment: Segment = TestEntityFactory.createSegment({ parts: [unplannedOnAirPart] })
          const partEntityService: PartEntityService = createPartEntityService()
          const partEntityServiceSpy: PartEntityService = spy(partEntityService)
          const testee: SegmentEntityService = createTestee(partEntityService)

          testee.insertPartAsOnAir(segment, newPart, Date.now())

          verify(partEntityServiceSpy.takeOffAir(unplannedOnAirPart, anyNumber())).once()
        })
      })

      describe('when the unplanned on-air part is succeeded by another part', () => {
        it('inserts the part as on-air after the unplanned on-air part', () => {
          const unplannedOnAirPart: Part = TestEntityFactory.createPart({ isOnAir: true, isPlanned: false })
          const newPart: Part = TestEntityFactory.createPart({ isPlanned: false })
          const anotherPart: Part = TestEntityFactory.createPart()
          const segment: Segment = TestEntityFactory.createSegment({ parts: [unplannedOnAirPart, anotherPart] })
          const testee: SegmentEntityService = createTestee()

          const result: Segment = testee.insertPartAsOnAir(segment, newPart, Date.now())

          expect(result.parts[1]).toEqual(newPart)
        })

        it('takes the unplanned on-air part off-air', () => {
          const unplannedOnAirPart: Part = TestEntityFactory.createPart({ isOnAir: true, isPlanned: false })
          const newPart: Part = TestEntityFactory.createPart({ isPlanned: false })
          const anotherPart: Part = TestEntityFactory.createPart()
          const segment: Segment = TestEntityFactory.createSegment({ parts: [unplannedOnAirPart, anotherPart] })
          const partEntityService: PartEntityService = createPartEntityService()
          const partEntityServiceSpy: PartEntityService = spy(partEntityService)
          const testee: SegmentEntityService = createTestee(partEntityService)

          testee.insertPartAsOnAir(segment, newPart, Date.now())

          verify(partEntityServiceSpy.takeOffAir(unplannedOnAirPart, anyNumber())).once()
        })
      })
    })
  })

  describe(SegmentEntityService.prototype.insertPartAsNext.name, () => {
    describe('when next part is nonadjacent to on-air part', () => {
      describe('when next part is in same segment', () => {
        it("it inserts the new part with respect to it's own ranks", () => {
          const onAirPart: Part = TestEntityFactory.createPart({ id: 'on-air-part-id', isOnAir: true, rank: 0.1 })
          const nextPart: Part = TestEntityFactory.createPart({ id: 'next-part-id', isNext: true, rank: 2 })
          const newPart: Part = TestEntityFactory.createPart({ id: 'new-part-id', isNext: true, rank: 1 })
          const segment: Segment = TestEntityFactory.createSegment({ parts: [onAirPart, nextPart] })
          const testee: SegmentEntityService = createTestee()

          const result: Segment = testee.insertPartAsNext(segment, newPart)

          expect(result.parts[0].rank).toBeLessThan(result.parts[1].rank)
          expect(result.parts[1].rank).toBeLessThan(result.parts[2].rank)

          expect(result.parts[0].id).toEqual(onAirPart.id)
          expect(result.parts[1].id).toEqual(newPart.id)
          expect(result.parts[2].id).toEqual(nextPart.id)
        })

        it('unmarks the next nonadjacent next part as next', () => {
          const onAirPart: Part = TestEntityFactory.createPart({ id: 'on-air-part-id', isOnAir: true })
          const nextPart: Part = TestEntityFactory.createPart({ id: 'next-part-id', isNext: true })
          const newPart: Part = TestEntityFactory.createPart({ id: 'new-part-id', isNext: true })
          const segment: Segment = TestEntityFactory.createSegment({ parts: [onAirPart, nextPart] })
          const testee: SegmentEntityService = createTestee()

          const result: Segment = testee.insertPartAsNext(segment, newPart)

          expect(result.parts.find(part => part.id === nextPart.id)?.isNext).toBe(false)
        })
      })
    })

    describe('when next part is adjacent to on-air part', () => {
      describe('when next part is planned', () => {
        it('inserts the new part in between the on-air part and the adjacent next part', () => {
          const onAirPart: Part = TestEntityFactory.createPart({ id: 'on-air-part-id', isOnAir: true, rank: 0 })
          const nextPart: Part = TestEntityFactory.createPart({ id: 'next-part-id', isNext: true, isPlanned: true, rank: 2 })
          const newPart: Part = TestEntityFactory.createPart({ id: 'new-part-id', isNext: true, rank: 1 })
          const segment: Segment = TestEntityFactory.createSegment({ parts: [onAirPart, nextPart] })
          const testee: SegmentEntityService = createTestee()

          const result: Segment = testee.insertPartAsNext(segment, newPart)

          expect(result.parts[1]).toEqual(newPart)
          expect(result.parts[2]).toEqual({ ...nextPart, isNext: false })
          expect(result.parts[0].rank).toBeLessThan(result.parts[1].rank)
          expect(result.parts[1].rank).toBeLessThan(result.parts[2].rank)
        })

        it('unmarks the adjacent next part as next', () => {
          const onAirPart: Part = TestEntityFactory.createPart({ id: 'on-air-part-id', isOnAir: true })
          const nextPart: Part = TestEntityFactory.createPart({ id: 'next-part-id', isNext: true, isPlanned: true })
          const newPart: Part = TestEntityFactory.createPart({ id: 'new-part-id', isNext: true })
          const segment: Segment = TestEntityFactory.createSegment({ parts: [onAirPart, nextPart] })
          const testee: SegmentEntityService = createTestee()

          const result: Segment = testee.insertPartAsNext(segment, newPart)

          expect(result.parts.find(part => part.id === nextPart.id)?.isNext).toBe(false)
        })
      })

      describe('when next part is unplanned', () => {
        it('replaces the unplanned part marked as next', () => {
          const onAirPart: Part = TestEntityFactory.createPart({ id: 'on-air-part-id', isOnAir: true })
          const nextPart: Part = TestEntityFactory.createPart({ id: 'next-part-id', isNext: true, isPlanned: false })
          const newPart: Part = TestEntityFactory.createPart({ id: 'new-part-id', isNext: true })
          const segment: Segment = TestEntityFactory.createSegment({ parts: [onAirPart, nextPart] })
          const testee: SegmentEntityService = createTestee()

          const result: Segment = testee.insertPartAsNext(segment, newPart)

          expect(result.parts.length).toBe(2)
          expect(result.parts[0]).toEqual(onAirPart)
          expect(result.parts[1]).toEqual(newPart)
        })
      })
    })
  })

  describe(SegmentEntityService.prototype.removeUnplannedUnplayedPartsAndPiecesExceptNextPart.name, () => {
    it('removes unplanned unplayed parts', () => {
      const playedPart: Part = TestEntityFactory.createPart({ isPlanned: true })
      const playedUnplannedPart: Part = TestEntityFactory.createPart({ isPlanned: false, playedDuration: 1234 })
      const unplannedUnplayedPart1: Part = TestEntityFactory.createPart({ isPlanned: false, playedDuration: 0 })
      const unplannedUnplayedPart2: Part = TestEntityFactory.createPart({ isPlanned: false, playedDuration: 0 })
      const unplannedUnplayedPart3: Part = TestEntityFactory.createPart({ isPlanned: false, playedDuration: 0 })
      const parts: Part[] = [unplannedUnplayedPart1, playedPart, unplannedUnplayedPart2, playedUnplannedPart, unplannedUnplayedPart3]
      const expectedParts: Part[] = [playedPart, playedUnplannedPart]
      const segment: Segment = TestEntityFactory.createSegment({ parts })
      const testee: SegmentEntityService = createTestee()

      const result: Segment = testee.removeUnplannedUnplayedPartsAndPiecesExceptNextPart(segment)

      expect(result.parts).toEqual(expectedParts)
    })

    it('removes unplanned pieces from next part', () => {
      const onAirPart: Part = TestEntityFactory.createPart({ isOnAir: true })
      const nextPart: Part = TestEntityFactory.createPart({ isNext: true })
      const segment: Segment = TestEntityFactory.createSegment({ parts: [onAirPart, nextPart] })
      const partEntityService: PartEntityService = createPartEntityService()
      const partEntityServiceSpy: PartEntityService = spy(partEntityService)
      const testee: SegmentEntityService = createTestee(partEntityService)

      testee.removeUnplannedUnplayedPartsAndPiecesExceptNextPart(segment)

      verify(partEntityServiceSpy.reset(onAirPart)).never()
      verify(partEntityServiceSpy.reset(nextPart)).once()
    })
  })

  describe('next Part is unplanned', () => {
    it('does not remove the next Part', () => {
      const onAirPart: Part = TestEntityFactory.createPart({ isOnAir: true })
      const nextPart: Part = TestEntityFactory.createPart({ isNext: true, isPlanned: false })
      const segment: Segment = TestEntityFactory.createSegment({ parts: [onAirPart, nextPart] })

      const testee: SegmentEntityService = createTestee()

      const result: Segment = testee.removeUnplannedUnplayedPartsAndPiecesExceptNextPart(segment)
      expect(result.parts).toContain(nextPart)
    })

    it('does not reset the Pieces of the next Part', () => {
      const onAirPart: Part = TestEntityFactory.createPart({ isOnAir: true })
      const nextPart: Part = TestEntityFactory.createPart({ isNext: true, isPlanned: false })
      const segment: Segment = TestEntityFactory.createSegment({ parts: [onAirPart, nextPart] })

      const partEntityService: PartEntityService = createPartEntityService()
      const partEntityServiceSpy: PartEntityService = spy(partEntityService)
      const testee: SegmentEntityService = createTestee(partEntityService)

      testee.removeUnplannedUnplayedPartsAndPiecesExceptNextPart(segment)

      verify(partEntityServiceSpy.reset(nextPart)).never()
    })
  })
})

function createTestee(maybePartEntityService?: PartEntityService): SegmentEntityService {
  const partService: PartEntityService = maybePartEntityService ?? createPartEntityService()
  return new SegmentEntityService(partService)
}

function createPartEntityService(): PartEntityService {
  return new PartEntityService(new PieceEntityService())
}
