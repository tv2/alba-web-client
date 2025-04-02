import { EntityParser } from '../abstractions/entity-parser.service'
import { BasicRundown } from '../models/basic-rundown'
import { Rundown } from '../models/rundown'
import { Segment } from '../models/segment'
import * as zod from 'zod'
import { ShowStyleVariant } from '../models/show-style-variant'
import { Tv2PieceType } from '../enums/tv2-piece-type'
import { Tv2OutputLayer } from '../models/tv2-output-layer'
import { Tv2Piece } from '../models/tv2-piece'
import { RundownTimingType } from '../enums/rundown-timing-type'
import { Tv2AudioMode } from '../enums/tv2-audio-mode'
import { Tv2Binding, Tv2ActionContentType, Tv2BindingType } from '../../shared/models/tv2-action'
import { Media } from '../../shared/services/media'
import { PartActionType, PieceActionType } from '../../shared/models/action-type'
import { SystemInformation } from '../../shared/models/system-information'
import { Tv2Part } from '../models/tv2-part'
import { PieceLifespan } from '../models/piece-lifespan'
import { StatusMessage } from '../../shared/models/status-message'
import { StatusCode } from '../../shared/enums/status-code'
import { RundownMode } from '../enums/rundown-mode'
import { TakeMode } from '../enums/take-mode'
import { OperationType } from 'src/app/shared/models/macro'

export class ZodEntityParser implements EntityParser {
  private readonly blueprintConfigurationParser = zod.object({
    GfxDefaults: zod
      .object({
        id: zod.optional(zod.string()),
        DefaultSetupName: zod.object({
          value: zod.string(),
          label: zod.string(),
        }),
        DefaultSchema: zod.object({
          value: zod.string(),
          label: zod.string(),
        }),
        DefaultDesign: zod.object({
          value: zod.string(),
          label: zod.string(),
        }),
      })
      .array(),
  })

  private readonly showStyleVariantParser = zod.object({
    id: zod.string().min(1),
    showStyleBaseId: zod.string().min(1),
    name: zod.string().min(1),
    blueprintConfiguration: this.blueprintConfigurationParser,
  })

  private readonly pieceParser = zod.object({
    id: zod.string().min(1),
    partId: zod.string().min(1),
    rundownId: zod.string().min(1),
    name: zod.string().min(0),
    layer: zod.string().min(1),
    start: zod.number(),
    duration: zod.number().optional(),
    executedAt: zod.number(),
    isPlanned: zod.boolean(),
    createdFromActionId: zod.string().optional(),
    lifespan: zod.nativeEnum(PieceLifespan),
    // TODO: Should this be less TV2 specific.
    metadata: zod.object({
      type: zod.nativeEnum(Tv2PieceType),
      outputLayer: zod.nativeEnum(Tv2OutputLayer).optional(),
      audioMode: zod.nativeEnum(Tv2AudioMode).optional(),
      sourceName: zod.string().optional(),
      graphicTemplateName: zod.string().optional(),
    }),
  })

  private readonly invalidityParser = zod.object({ reason: zod.string() })

  private readonly partParser = zod.object({
    id: zod.string().min(1),
    rank: zod.number(),
    segmentId: zod.string().min(1),
    isOnAir: zod.boolean(),
    isNext: zod.boolean(),
    pieces: this.pieceParser.array(),
    expectedDuration: zod
      .number()
      .nullish()
      .transform(expectedDuration => expectedDuration ?? undefined), // TODO: Normalize the type to number | undefined
    executedAt: zod.number(),
    playedDuration: zod.number(),
    autoNext: zod.object({ overlap: zod.number() }).optional(),
    isUnsynced: zod.boolean(),
    isPlanned: zod.boolean(),
    isUntimed: zod.boolean(),
    metadata: zod
      .object({
        actionId: zod.string().optional(),
      })
      .optional(),
    replacedPlannedPieces: zod.array(this.pieceParser).default([]),
    invalidity: this.invalidityParser.optional(),
  })

  private readonly segmentParser = zod.object({
    id: zod.string().min(1),
    rundownId: zod.string().min(1),
    name: zod.string(),
    isOnAir: zod.boolean(),
    isNext: zod.boolean(),
    isUntimed: zod.boolean(),
    isUnsynced: zod.boolean(),
    parts: this.partParser.array(),
    rank: zod.number(),
    isHidden: zod.boolean(),
    referenceTag: zod.string().optional(),
    expectedDurationInMs: zod.number().optional(),
    executedAtEpochTime: zod.number().optional(),
    metadata: zod
      .object({
        miniShelfVideoClipFile: zod.string().optional(),
      })
      .optional(),
    invalidity: this.invalidityParser.optional(),
  })

  private readonly basicRundownParser = zod.object({
    id: zod.string().min(1),
    name: zod.string(),
    mode: zod.nativeEnum(RundownMode),
    takeMode: zod.nativeEnum(TakeMode),
    modifiedAt: zod.number(),
    timing: zod
      .object({
        type: zod.literal(RundownTimingType.UNSCHEDULED),
        expectedDurationInMs: zod.number().optional(),
      })
      .or(
        zod.object({
          type: zod.literal(RundownTimingType.FORWARD),
          expectedStartEpochTime: zod.number(),
          expectedDurationInMs: zod.number().optional(),
          expectedEndEpochTime: zod.number().optional(),
        })
      )
      .or(
        zod.object({
          type: zod.literal(RundownTimingType.BACKWARD),
          expectedStartEpochTime: zod.number().optional(),
          expectedDurationInMs: zod.number().optional(),
          expectedEndEpochTime: zod.number(),
        })
      ),
  })

  private readonly basicRundownsParser = this.basicRundownParser.array()

  private readonly rundownParser = this.basicRundownParser.extend({
    segments: this.segmentParser.array(),
    infinitePieces: this.pieceParser.array(),
  })

  private readonly tv2ActionParser = zod.object({
    bindingType: zod.literal(Tv2BindingType.ACTION_BINDING),
    id: zod.string(),
    name: zod.string(),
    rank: zod.number(),
    type: zod.nativeEnum(PartActionType).or(zod.nativeEnum(PieceActionType)),
    metadata: zod.object({
      contentType: zod.nativeEnum(Tv2ActionContentType),
    }),
  })

  private readonly zodOperationParser = zod.object({
    type: zod.nativeEnum(OperationType),
    actionId: zod.string(),
    delayNextOperationMs: zod.number(),
    actionArguments: zod.number().or(zod.string().optional()).optional(),
  })

 private readonly tv2MacroParser = zod.object({
    bindingType: zod.literal(Tv2BindingType.MACRO_BINDING),
    id: zod.string(),
    name: zod.string(),
    operations: this.zodOperationParser.array(),
  })

  private readonly tv2BindingSchema = zod.discriminatedUnion('bindingType', [this.tv2ActionParser, this.tv2MacroParser])

  private readonly mediaAssetParser = zod.object({
    id: zod.string(),
    sourceName: zod.string(),
    duration: zod.number(),
  })

  private readonly mediaAssetsParser = this.mediaAssetParser.array()

  private readonly systemInformationParser = zod.object({
    name: zod.string(),
  })

  private readonly statusMessageParser = zod.object({
    id: zod.string(),
    title: zod.string(),
    message: zod.string(),
    statusCode: zod.nativeEnum(StatusCode),
  })

  private readonly statusMessagesParser = this.statusMessageParser.array()

  public parsePiece(piece: unknown): Tv2Piece {
    return this.pieceParser.parse(piece)
  }

  public parsePart(part: unknown): Tv2Part {
    return this.partParser.parse(part)
  }

  public parseSegment(segment: unknown): Segment {
    return this.segmentParser.parse(segment)
  }

  public parseBasicRundown(basicRundown: unknown): BasicRundown {
    return this.basicRundownParser.parse(basicRundown)
  }

  public parseBasicRundowns(basicRundowns: unknown): BasicRundown[] {
    return this.basicRundownsParser.parse(basicRundowns)
  }

  public parseRundown(rundown: unknown): Rundown {
    return this.rundownParser.parse(rundown)
  }

  public parseShowStyleVariant(showStyleVariant: unknown): ShowStyleVariant {
    return this.showStyleVariantParser.parse(showStyleVariant)
  }

  public parseTv2Action(tv2Action: unknown): Tv2Binding {
    return this.tv2BindingSchema.parse(tv2Action)
  }

  public parseMediaAsset(mediaAsset: unknown): Media {
    return this.mediaAssetParser.parse(mediaAsset)
  }

  public parseMediaAssets(mediaAssets: unknown): Media[] {
    return this.mediaAssetsParser.parse(mediaAssets)
  }

  public parseSystemInformation(systemInformation: unknown): SystemInformation {
    return this.systemInformationParser.parse(systemInformation)
  }

  public parseStatusMessage(statusMessages: unknown): StatusMessage {
    return this.statusMessageParser.parse(statusMessages)
  }

  public parseStatusMessages(statusMessages: unknown): StatusMessage[] {
    return this.statusMessagesParser.parse(statusMessages)
  }
}
