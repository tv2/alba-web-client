import { MacroEventObserver } from './macro-event-observer.service'
import { anything, instance, mock, verify, when } from '@typestrong/ts-mockito'
import { EventObserver } from '../../event-system/abstractions/event-observer.service'
import { Logger } from '../abstractions/logger.service'
import { TestLoggerFactory } from '../../test/factories/test-logger.factory'
import { MacroEventParser } from '../abstractions/macro-event-parser'
import { MacroEventType } from '../models/macro-event-type'

describe(MacroEventObserver.name, () => {
  describe(MacroEventObserver.prototype.subscribeToMacroCreated.name, () => {
    it('subscribes to macros created events', () => {
      const mockedEventObserver = mock<EventObserver>()
      const subject = MacroEventType.MACRO_CREATED
      const testee: MacroEventObserver = createTestee({ eventObserver: instance(mockedEventObserver) })

      testee.subscribeToMacroCreated(() => {
        return
      })

      verify(mockedEventObserver.subscribe(subject, anything())).once()
      expect().nothing()
    })
  })

  describe(MacroEventObserver.prototype.subscribeToMacroUpdated.name, () => {
    it('subscribes to macros updated events', () => {
      const mockedEventObserver = mock<EventObserver>()
      const subject = MacroEventType.MACRO_UPDATED
      const testee: MacroEventObserver = createTestee({ eventObserver: instance(mockedEventObserver) })

      testee.subscribeToMacroUpdated(() => {
        return
      })
      verify(mockedEventObserver.subscribe(subject, anything())).once()
      expect().nothing()
    })
  })
  describe(MacroEventObserver.prototype.subscribeToMacroDeleted.name, () => {
    it('subscribes to macros deleted events', () => {
      const mockedEventObserver = mock<EventObserver>()
      const subject = MacroEventType.MACRO_DELETED
      const testee: MacroEventObserver = createTestee({ eventObserver: instance(mockedEventObserver) })

      testee.subscribeToMacroDeleted(() => {
        return
      })
      verify(mockedEventObserver.subscribe(subject, anything())).once()
      expect().nothing()
    })
  })
})

function createTestee(
  parameters: {
    eventObserver?: EventObserver
    macroEventParser?: MacroEventParser
    logger?: Logger
  } = {}
): MacroEventObserver {
  const mockedEventObserver: EventObserver = parameters.eventObserver ?? instance(mock<EventObserver>())
  const mockedRundownEventParser: MacroEventParser = parameters.macroEventParser ?? instance(createMockOfMacroEventParser())
  const mockedLogger: Logger = parameters.logger ?? createLogger()
  return new MacroEventObserver(mockedEventObserver, mockedRundownEventParser, mockedLogger)
}

function createMockOfMacroEventParser(): MacroEventParser {
  const mockedRundownEventParser = mock<MacroEventParser>()
  when(mockedRundownEventParser.parseMacroCreatedEvent(anything())).thenCall(value => value)
  when(mockedRundownEventParser.parseMacroUpdatedEvent(anything())).thenCall(value => value)
  when(mockedRundownEventParser.parseMacroUpdatedEvent(anything())).thenCall(value => value)
  return mockedRundownEventParser
}

function createLogger(): Logger {
  const testLoggerFactory: TestLoggerFactory = new TestLoggerFactory()
  return testLoggerFactory.createLogger()
}
