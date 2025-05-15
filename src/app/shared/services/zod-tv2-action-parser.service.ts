import { Tv2ActionParser } from '../abstractions/tv2-action-parser.service'
import { Tv2Action } from '../models/tv2-action'
import { Action } from '../models/action'
import * as zod from 'zod'
import { PlayoutContentType } from '../../core/enums/playout-content-type'

export class ZodTv2ActionParser implements Tv2ActionParser {
  private readonly tv2ActionMetadataParser = zod
    .object({
      playoutContent: zod.object({
        type: zod.nativeEnum(PlayoutContentType),
      }),
    })
    .passthrough()

  public parseTv2Action(action: Action): Tv2Action {
    return {
      ...action,
      metadata: this.tv2ActionMetadataParser.parse(action.metadata),
    }
  }
}
