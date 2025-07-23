import { Tv2PieceTooltipContentFieldService } from './tv2-piece-tooltip-content-field.service'
import { Tv2OutputLayer } from '../../core/models/tv2-output-layer'
import { TestEntityFactory } from '../../test/factories/test-entity.factory'
import { TooltipContentField } from '../../shared/abstractions/tooltip-content-field'
import { Media } from '../../shared/services/media'
import { instance, mock } from '@typestrong/ts-mockito'
import { TimerPipe } from '../../shared/pipes/timer/timer.pipe'
import { PlayoutContentType } from '../../core/enums/playout-content-type'
import { Piece } from '../../core/models/piece'

describe(Tv2PieceTooltipContentFieldService.name, () => {
  it('should return no content fields for Tv2Piece with unknown PieceType', () => {
    const testee: Tv2PieceTooltipContentFieldService = createTestee()
    const piece: Piece = createTv2Piece(PlayoutContentType.UNKNOWN)
    const mediaForPiece: Media | undefined = undefined
    const pieceDurationInMs: number = 0

    const result: TooltipContentField[] = testee.getTooltipContentForPiece(piece, mediaForPiece, pieceDurationInMs)

    expect(result).toEqual([])
  })

  it('should return content fields for Tv2Pieces with valid PieceTypes', () => {
    const testee: Tv2PieceTooltipContentFieldService = createTestee()
    const mediaForAllPieces: Media | undefined = undefined
    const pieceDurationInMs: number = 0

    const validTooltipPlayoutContentTypes: PlayoutContentType[] = [
      PlayoutContentType.VIDEO_CLIP,
      PlayoutContentType.JINGLE,
      PlayoutContentType.AUDIO,
      PlayoutContentType.COMMAND,
      PlayoutContentType.GRAPHICS,
      PlayoutContentType.OVERLAY_GRAPHICS,
    ]

    const validTooltipPieces: Piece[] = validTooltipPlayoutContentTypes.map(type => createTv2Piece(type))

    validTooltipPieces.forEach(piece => {
      const result: TooltipContentField[] = testee.getTooltipContentForPiece(piece, mediaForAllPieces, pieceDurationInMs)
      expect(result.length).toBeGreaterThan(0)
    })
  })

  it('returns three content fields for a Tv2Piece of type VIDEO_CLIP', () => {
    const testee: Tv2PieceTooltipContentFieldService = createTestee()
    const mediaForAllPieces: Media | undefined = undefined
    const pieceDurationInMs: number = 0
    const videoClipPiece: Piece = createTv2Piece(PlayoutContentType.VIDEO_CLIP)

    const result: TooltipContentField[] = testee.getTooltipContentForPiece(videoClipPiece, mediaForAllPieces, pieceDurationInMs)

    expect(result.length).toEqual(3)
  })
})

function createTestee(): Tv2PieceTooltipContentFieldService {
  const mockedTimerPiper: TimerPipe = instance(mock<TimerPipe>())
  return new Tv2PieceTooltipContentFieldService(mockedTimerPiper)
}

function createTv2Piece(playoutContentType: PlayoutContentType, outputLayer: Tv2OutputLayer = Tv2OutputLayer.PROGRAM): Piece {
  return TestEntityFactory.createPiece({ metadata: { playoutContent: { type: playoutContentType }, outputLayer } })
}
