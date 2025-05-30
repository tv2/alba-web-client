import { Environment } from './environment-interface'
import { LogLevel } from '../app/core/abstractions/logger.service'

export const environment: Environment = {
  production: false,
  apiBaseUrl: `http://${window.location.hostname}:3010/tv2-server/api`,
  logLevel: LogLevel.DEBUG,
  eventStreamUrl: `ws://${window.location.hostname}:3010/tv2-server/ws`,
  sofieCoreBaseUrl: 'http://localhost:3000',
}
