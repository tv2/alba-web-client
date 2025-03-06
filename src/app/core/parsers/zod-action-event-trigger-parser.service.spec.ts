import { ZodTriggerEventParser } from './zod-trigger-event-parser.service'
import { TriggerCreatedEvent, TriggerDeletedEvent, TriggerUpdatedEvent } from '../models/trigger-event'
import { TriggerEventType } from '../models/trigger-event-type'
import { TriggerParser } from 'src/app/shared/abstractions/trigger-parser.service'
import { anything, instance, mock, when } from '@typestrong/ts-mockito'
import { KeyEventType } from 'src/app/keyboard/value-objects/key-event-type'
import { TriggerType } from '../../shared/enums/trigger-type'

describe(ZodTriggerEventParser.name, () => {
  describe(ZodTriggerEventParser.prototype.parseTriggerCreatedEvent.name, () => {
    it('parses a Trigger created event', () => {
      const triggerParser: TriggerParser = createMockOfTriggerParser()
      const testee: ZodTriggerEventParser = new ZodTriggerEventParser(instance(triggerParser))
      const event: TriggerCreatedEvent = {
        type: TriggerEventType.TRIGGER_CREATED,
        timestamp: Date.now(),
        trigger: {
          id: 'someTriggerId',
          actionId: 'someActionId',
          type: TriggerType.ACTION,
          data: {
            overrideColor: '',
            keys: ['randomKey'],
            label: 'randomLabel',
            triggerOn: KeyEventType.PRESSED,
            actionArguments: 100,
          },
        },
      }
      const result: TriggerCreatedEvent = testee.parseTriggerCreatedEvent(event)
      expect(result).toEqual(event)
    })
  })

  describe(ZodTriggerEventParser.prototype.parseTriggerUpdatedEvent.name, () => {
    it('parses a Trigger updated event', () => {
      const triggerParser: TriggerParser = createMockOfTriggerParser()
      const testee: ZodTriggerEventParser = new ZodTriggerEventParser(instance(triggerParser))
      const event: TriggerUpdatedEvent = {
        type: TriggerEventType.TRIGGER_UPDATED,
        timestamp: Date.now(),
        trigger: {
          id: 'someTriggerId',
          actionId: 'someActionId',
          type: TriggerType.ACTION,
          data: {
            overrideColor: '',
            keys: ['randomKey'],
            label: 'randomLabel',
            triggerOn: KeyEventType.PRESSED,
            actionArguments: 100,
          },
        },
      }
      const result: TriggerUpdatedEvent = testee.parseTriggerUpdatedEvent(event)
      expect(result).toEqual(event)
    })
  })

  describe(ZodTriggerEventParser.prototype.parseTriggerDeletedEvent.name, () => {
    it('parses a Trigger deleted event', () => {
      const triggerParser: TriggerParser = createMockOfTriggerParser()
      const testee: ZodTriggerEventParser = new ZodTriggerEventParser(instance(triggerParser))
      const event: TriggerDeletedEvent = {
        type: TriggerEventType.TRIGGER_DELETED,
        timestamp: Date.now(),
        triggerId: 'someTriggerId',
      }
      const result: TriggerDeletedEvent = testee.parseTriggerDeletedEvent(event)
      expect(result).toEqual(event)
    })
  })
})

function createMockOfTriggerParser(): TriggerParser {
  const mockedTriggerParser = mock<TriggerParser>()
  when(mockedTriggerParser.parseTrigger(anything())).thenCall(data => data)
  return mockedTriggerParser
}
