import { PartEntityService } from './part-entity.service'
import { Part } from '../../models/part'
import { TestEntityFactory } from '../../../test/factories/test-entity.factory'
import { Piece } from '../../models/piece'
import { PieceEntityService } from './piece-entity.service'

describe(PartEntityService.name, () => {
  beforeEach(() => {
    jasmine.clock().install()
    jasmine.clock().mockDate()
  })
  afterEach(() => jasmine.clock().uninstall())

  describe(PartEntityService.prototype.putOnAir.name, () => {
    describe('given an off-air part', () => {
      it('resets played duration', () => {
        const part: Part = TestEntityFactory.createPart({ playedDuration: 1234 })
        const testee: PartEntityService = createTestee()

        const result: Part = testee.putOnAir(part, Date.now())

        expect(result.playedDuration).toBe(0)
      })

      it('marks part as on-air', () => {
        const part: Part = TestEntityFactory.createPart()
        const testee: PartEntityService = createTestee()

        const result: Part = testee.putOnAir(part, Date.now())

        expect(result.isOnAir).toBeTrue()
      })

      it('set when part was executed', () => {
        const part: Part = TestEntityFactory.createPart()
        const testee: PartEntityService = createTestee()
        const executedAt: number = Date.now()

        const result: Part = testee.putOnAir(part, executedAt)

        expect(result.executedAt).toBe(executedAt)
      })
    })
  })

  describe(PartEntityService.prototype.takeOffAir.name, () => {
    describe('when given an on-air part', () => {
      it('marks part as off-air', () => {
        const executedAt: number = Date.now()
        const part: Part = TestEntityFactory.createPart({ isOnAir: true, executedAt })
        const testee: PartEntityService = createTestee()

        const result: Part = testee.takeOffAir(part, Date.now())

        expect(result.isOnAir).toBeFalse()
      })

      it('sets played duration', () => {
        const executedAt: number = Date.now()
        const part: Part = TestEntityFactory.createPart({ isOnAir: true, executedAt })
        const testee: PartEntityService = createTestee()
        const expectedPlayedDuration: number = 6000

        jasmine.clock().tick(expectedPlayedDuration)
        const takenOffAirAt: number = Date.now()
        const result: Part = testee.takeOffAir(part, takenOffAirAt)

        expect(result.playedDuration).toBe(expectedPlayedDuration)
      })
    })
  })

  describe(PartEntityService.prototype.setAsNextPart.name, () => {
    it('marks part as next', () => {
      const part: Part = TestEntityFactory.createPart()
      const testee: PartEntityService = createTestee()

      const result: Part = testee.setAsNextPart(part)

      expect(result.isNext).toBeTrue()
    })
  })

  describe(PartEntityService.prototype.unmarkPartAsNext.name, () => {
    it('unmarks part as next', () => {
      const part: Part = TestEntityFactory.createPart({ isNext: true })
      const testee: PartEntityService = createTestee()

      const result: Part = testee.unmarkPartAsNext(part)

      expect(result.isNext).toBeFalse()
    })
  })

  describe(PartEntityService.prototype.reset.name, () => {
    it('resets played duration', () => {
      const part: Part = TestEntityFactory.createPart({ playedDuration: 1234 })
      const testee: PartEntityService = createTestee()

      const result: Part = testee.reset(part)

      expect(result.playedDuration).toBe(0)
    })

    it('resets when part was taken', () => {
      const part: Part = TestEntityFactory.createPart({ executedAt: 1234 })
      const testee: PartEntityService = createTestee()

      const result: Part = testee.reset(part)

      expect(result.executedAt).toBe(0)
    })
  })

  describe(PartEntityService.prototype.getDuration.name, () => {
    describe('part is on-air', () => {
      describe('part has auto-next', () => {
        describe('auto-next overlap duration is longer than the time since part was taken', () => {
          it('returns the auto-next overlap duration subtracted from the expected duration', () => {
            const autoNextOverlapDuration: number = 1234
            const expectedPartDuration: number = 3456
            const part: Part = TestEntityFactory.createPart({
              isOnAir: true,
              autoNext: { overlap: autoNextOverlapDuration },
              executedAt: Date.now(),
              expectedDuration: expectedPartDuration,
            })
            jasmine.clock().tick(100)
            const testee: PartEntityService = createTestee()
            const expectedResult: number = expectedPartDuration - autoNextOverlapDuration

            const result: number = testee.getDuration(part, Date.now())

            expect(result).toBe(expectedResult)
          })
        })

        describe('auto-next overlap duration is shorter than the time since part was taken', () => {
          it('returns the time since part was taken', () => {
            const autoNextOverlapDuration: number = 3456
            const playedDuration: number = autoNextOverlapDuration + 2000
            const part: Part = TestEntityFactory.createPart({
              isOnAir: true,
              autoNext: { overlap: autoNextOverlapDuration },
              executedAt: Date.now(),
            })
            jasmine.clock().tick(playedDuration)
            const testee: PartEntityService = createTestee()

            const result: number = testee.getDuration(part, Date.now())

            expect(result).toBe(playedDuration)
          })
        })
      })

      describe('part has manual take next', () => {
        describe('part has expected duration', () => {
          describe('expected duration is longer than the time since part was taken', () => {
            it('returns the expected duration', () => {
              const expectedDuration: number = 3456
              const playedDuration: number = 2000
              const part: Part = TestEntityFactory.createPart({
                isOnAir: true,
                expectedDuration,
                executedAt: Date.now(),
              })
              jasmine.clock().tick(playedDuration)
              const testee: PartEntityService = createTestee()

              const result: number = testee.getDuration(part, Date.now())

              expect(result).toBe(expectedDuration)
            })
          })

          describe('expected duration is shorter than the time since part was taken', () => {
            it('returns the time since part was taken', () => {
              const expectedDuration: number = 3456
              const playedDuration: number = 4000
              const part: Part = TestEntityFactory.createPart({
                isOnAir: true,
                expectedDuration,
                executedAt: Date.now(),
              })
              jasmine.clock().tick(playedDuration)
              const testee: PartEntityService = createTestee()

              const result: number = testee.getDuration(part, Date.now())

              expect(result).toBe(playedDuration)
            })
          })
        })

        describe('part has no expected duration', () => {
          describe('default part duration is longer than the time since part was taken', () => {
            it('returns the default part duration', () => {
              const testee: PartEntityService = createTestee()
              const playedDuration: number = testee.defaultPartDurationInMs / 2
              const part: Part = TestEntityFactory.createPart({
                isOnAir: true,
                executedAt: Date.now(),
              })
              jasmine.clock().tick(playedDuration)

              const result: number = testee.getDuration(part, Date.now())

              expect(result).toBe(testee.defaultPartDurationInMs)
            })
          })

          describe('default part duration is shorter than the time since part was taken', () => {
            it('returns the time since part was taken', () => {
              const testee: PartEntityService = createTestee()
              const playedDuration: number = testee.defaultPartDurationInMs + 5000
              const part: Part = TestEntityFactory.createPart({
                isOnAir: true,
                executedAt: Date.now(),
              })
              jasmine.clock().tick(playedDuration)

              const result: number = testee.getDuration(part, Date.now())

              expect(result).toBe(playedDuration)
            })
          })
        })
      })
    })

    describe('part is OFF-AIR', () => {
      describe('part has auto-next', () => {
        describe('part has a played duration', () => {
          it('returns played duration', () => {
            const autoNextOverlapDuration: number = 3456
            const playedDuration: number = 1234
            const part: Part = TestEntityFactory.createPart({
              isOnAir: false,
              autoNext: { overlap: autoNextOverlapDuration },
              playedDuration,
              executedAt: Date.now(),
            })
            jasmine.clock().tick(playedDuration)
            const testee: PartEntityService = createTestee()

            const result: number = testee.getDuration(part, Date.now())

            expect(result).toBe(playedDuration)
          })
        })

        describe('part has no played duration', () => {
          it('returns the auto-next overlap duration subtracted from the expected duration', () => {
            const autoNextOverlapDuration: number = 1234
            const expectedPartDuration: number = 4321
            const part: Part = TestEntityFactory.createPart({
              isOnAir: false,
              autoNext: { overlap: autoNextOverlapDuration },
              expectedDuration: expectedPartDuration,
            })
            const testee: PartEntityService = createTestee()
            const expectedResult: number = expectedPartDuration - autoNextOverlapDuration

            const result: number = testee.getDuration(part, Date.now())

            expect(result).toBe(expectedResult)
          })
        })
      })

      describe('part has manual take next', () => {
        describe('part has a played duration', () => {
          it('returns played duration', () => {
            const playedDuration: number = 1234
            const part: Part = TestEntityFactory.createPart({
              isOnAir: false,
              playedDuration,
            })
            jasmine.clock().tick(playedDuration)
            const testee: PartEntityService = createTestee()

            const result: number = testee.getDuration(part, Date.now())

            expect(result).toBe(playedDuration)
          })
        })

        describe('part has no played duration', () => {
          describe('part has expected duration', () => {
            it('returns the expected duration', () => {
              const expectedDuration: number = 1234
              const part: Part = TestEntityFactory.createPart({
                isOnAir: false,
                playedDuration: expectedDuration,
              })
              jasmine.clock().tick(expectedDuration)
              const testee: PartEntityService = createTestee()

              const result: number = testee.getDuration(part, Date.now())

              expect(result).toBe(expectedDuration)
            })
          })

          describe('part has no expected duration', () => {
            it('returns the default part duration', () => {
              const part: Part = TestEntityFactory.createPart({ isOnAir: false })
              const testee: PartEntityService = createTestee()

              const result: number = testee.getDuration(part, Date.now())

              expect(result).toBe(testee.defaultPartDurationInMs)
            })
          })
        })
      })
    })
  })

  describe(PartEntityService.prototype.reset.name, () => {
    it('removes all unplanned pieces', () => {
      const plannedPiece1: Piece = TestEntityFactory.createPiece({ isPlanned: true })
      const plannedPiece2: Piece = TestEntityFactory.createPiece({ isPlanned: true })
      const plannedPiece3: Piece = TestEntityFactory.createPiece({ isPlanned: true })
      const pieces: Piece[] = [
        plannedPiece1,
        TestEntityFactory.createPiece({ isPlanned: false }),
        TestEntityFactory.createPiece({ isPlanned: false }),
        plannedPiece2,
        TestEntityFactory.createPiece({ isPlanned: false }),
        plannedPiece3,
      ]
      const part = TestEntityFactory.createPart({ pieces })
      const expectedPieces: Piece[] = [plannedPiece1, plannedPiece2, plannedPiece3]
      const testee: PartEntityService = createTestee()

      const result: Part = testee.reset(part)

      expect(result.pieces).toEqual(expectedPieces)
    })
  })
})

function createTestee(params: { pieceEntityService?: PieceEntityService } = {}): PartEntityService {
  return new PartEntityService(params.pieceEntityService ?? new PieceEntityService())
}
