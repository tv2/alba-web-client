import { Injectable } from '@angular/core'
import { Segment } from '../../core/models/segment'

const MAX_PARTS_IN_SEGMENT: number = 1000 // Notice: Must match PART_RANK_FRACTION_FACTOR from Sofie Core TV2 blueprints

@Injectable()
export class ActionRankService {
  public getActionRankForPart(segment: Segment, partId: string): number {
    const partIndex: number = Math.max(
      0,
      segment.parts.findIndex(part => part.id == partId)
    )
    return segment.rank + partIndex / MAX_PARTS_IN_SEGMENT
  }

  public getActionRankAfter(actionRank: number): number {
    return (Math.floor(actionRank * MAX_PARTS_IN_SEGMENT) + 1) / MAX_PARTS_IN_SEGMENT
  }
}
