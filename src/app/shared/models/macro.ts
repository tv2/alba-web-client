export interface Macro {
  id: string
  name: string
  operations: Operation[]
}

export type Operation = ActionOperation

export interface BaseOperation {
  type: OperationType
  delayNextOperationMs: number
}

export interface ActionOperation extends BaseOperation {
  type: OperationType.ACTION
  actionId: string
}

export enum OperationType {
  ACTION = 'ACTION',
}
