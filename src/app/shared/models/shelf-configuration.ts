import { PlayoutContentType } from '../../core/enums/playout-content-type'
import { StaticAction } from './static-action'

export interface ShelfConfiguration {
  id: string
  actionPanelConfigurations: ShelfActionPanelConfiguration[]
  staticActions: StaticAction[]
  shouldShowShelf: boolean
}

export interface ShelfActionPanelConfiguration {
  id: string
  name: string
  rank: number
  actionFilter: PlayoutContentType[]
}
