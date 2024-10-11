import { StatusCode } from '../enums/status-code'

export interface Notification {
  id: string
  title: string
  message?: string
  statusCode: StatusCode
  isPersistent: boolean
}
