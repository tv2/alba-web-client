import { Environment } from './environment-interface'
import { LogLevel } from '../app/core/abstractions/logger.service'

const SOFIE_CORE_SUBDOMAIN: string = 'old'

export const environment: Environment = {
  production: true,
  apiBaseUrl: `${window.location.origin}/tv2-server/api`,
  logLevel: LogLevel.INFO,
  eventStreamUrl: `ws://${window.location.hostname}/tv2-server/ws`,
  sofieCoreBaseUrl: `http://${SOFIE_CORE_SUBDOMAIN}.${window.location.hostname}`,
}
