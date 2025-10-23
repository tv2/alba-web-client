import { enableProdMode, importProvidersFrom } from '@angular/core'

import { environment } from './environments/environment'
import { DeviceDetectorService } from './app/shared/services/device-detector.service'
import { CommonModule } from '@angular/common'
import { BrowserModule, bootstrapApplication } from '@angular/platform-browser'
import { provideAnimations } from '@angular/platform-browser/animations'
import { routes } from './app/routes'
import { AppComponent } from './app/app.component'
import { KeyboardConfigurationService } from './app/rundown-view/abstractions/keyboard-configuration.service'
import { ProducerKeyboardConfigurationService } from './app/rundown-view/services/producer-keyboard-configuration.service'
import { KeyBindingService } from './app/rundown-view/abstractions/key-binding.service'
import { TriggerProducerKeyBindingService } from './app/rundown-view/services/trigger-producer-key-binding.service'
import { KeyBindingEventService } from './app/keyboard/abstractions/key-binding-event.service'
import { Tv2KeyBindingEventService } from './app/keyboard/services/tv2-key-binding-event.service'
import { KeyBindingMatcher } from './app/keyboard/abstractions/key-binding-matcher.service'
import { Tv2KeyBindingMatcher } from './app/keyboard/services/tv2-key-binding-matcher.service'
import { KeyAliasService } from './app/keyboard/abstractions/key-alias-service'
import { Tv2KeyAliasService } from './app/keyboard/services/tv2-key-alias.service'
import { SystemKeyBindingFactory } from './app/rundown-view/factories/system-key-binding-factory.service'
import { MiniShelfCycleService } from './app/rundown-view/services/mini-shelf-cycle.service'
import { MiniShelfNavigationService } from './app/rundown-view/services/mini-shelf-navigation.service'
import { SpanningUntilSegmentEndAugmenter } from './app/rundown-view/services/spanning-until-segment-end-augmenter.service'
import { PhysicalKeyboardLayoutService } from './app/keyboard/abstractions/physical-keyboard-layout.service'
import { Iso102PhysicalKeyboardLayoutService } from './app/keyboard/services/iso-102-physical-keyboard-layout.service'
import { Tv2PieceGroupService } from './app/rundown-view/services/tv2-piece-group.service'
import { KeyboardKeyLabelService } from './app/keyboard/abstractions/keyboard-key-label.service'
import { Tv2KeyboardKeyLabelService } from './app/keyboard/services/tv2-keyboard-key-label.service'
import { Tv2PieceTooltipContentFieldService } from './app/rundown-view/services/tv2-piece-tooltip-content-field.service'
import { Logger } from './app/core/abstractions/logger.service'
import { Tv2LoggerService } from './app/core/services/tv2-logger.service'
import { ActionService } from './app/shared/abstractions/action.service'
import { HttpActionService } from './app/shared/services/http/http-action.service'
import { TriggerService } from './app/shared/abstractions/trigger.service'
import { HttpTriggerService } from './app/shared/services/http/http-trigger.service'
import { ActionParser } from './app/shared/abstractions/action-parser.service'
import { ZodActionParser } from './app/shared/services/zod-action-parser.service'
import { TriggerParser } from './app/shared/abstractions/trigger-parser.service'
import { ZodTriggerParser } from './app/shared/services/zod-trigger-parser.service'
import { MacroParser } from './app/shared/abstractions/macro-parser.service'
import { ZodMacroParser } from './app/shared/services/zod-macro-parser.service'
import { Tv2ActionParser } from './app/shared/abstractions/tv2-action-parser.service'
import { ZodTv2ActionParser } from './app/shared/services/zod-tv2-action-parser.service'
import { ConfigurationParser } from './app/shared/abstractions/configuration-parser.service'
import { ZodConfigurationParser } from './app/shared/services/zod-configuration-parser.service'
import { ConfigurationService } from './app/shared/services/configuration.service'
import { RequestCoalescingConfigurationService } from './app/shared/services/request-coalescing-configuration.service'
import { MediaService } from './app/shared/services/media.service'
import { HttpMediaService } from './app/shared/services/http/http-media.service'
import { SystemInformationService } from './app/shared/services/system-information.service'
import { HttpSystemInformationService } from './app/shared/services/http/http-system-information.service'
import { FileDownloadService } from './app/shared/abstractions/file-download.service'
import { DomFileDownloadService } from './app/shared/services/dom-file-download.service'
import { KeyboardKeyService } from './app/shared/services/keyboard-key.service'
import { ApiKeyboardKeyService } from './app/shared/services/api-keyboard-key.service'
import { HttpErrorService } from './app/shared/services/http/http-error.service'
import { DialogService } from './app/shared/services/dialog.service'
import { DialogConfirmationService } from './app/shared/services/dialog-confirmation.service'
import { ConnectionErrorService } from './app/shared/services/connection-error.service'
import { Tv2OutputLayerService } from './app/shared/services/tv2-output-layer.service'
import { ActionStateService } from './app/shared/services/action-state.service'
import { MacroStateService } from './app/core/services/macro-state.service'
import { MacroHttpService } from './app/shared/services/http/macro-http.service'
import { MediaStateService } from './app/shared/services/media-state.service'
import { RundownNavigationService } from './app/shared/services/rundown-navigation.service'
import { TimerPipe } from './app/shared/pipes/timer/timer.pipe'
import { TranslatePlayoutContentTypePipe } from './app/shared/pipes/translate-action-type.pipe'
import { FormatKeyboardKeysPipe } from './app/shared/pipes/format-keyboard-keys.pipe'
import { ActionRankService } from './app/shared/services/action-rank.service'
import { KeyboardKeyComparer } from './app/shared/services/keyboard-key-comparer.service'
import { HttpConfigurationService } from './app/shared/services/http/http-configuration-service'
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'
import { ConnectionStatusObserver } from './app/core/services/connection-status-observer.service'
import { RundownEventObserver } from './app/core/services/rundown-event-observer.service'
import { RundownStateService } from './app/core/services/rundown-state.service'
import { BasicRundownStateService } from './app/core/services/basic-rundown-state.service'
import { ShowStyleVariantStateService } from './app/core/services/show-style-variant-state.service'
import { RundownEventParser } from './app/core/abstractions/rundown-event.parser'
import { ZodRundownEventParser } from './app/core/parsers/zod-rundown-event-parser.service'
import { ShowStyleVariantService } from './app/core/abstractions/show-style-variant.service'
import { HttpShowStyleVariantService } from './app/core/services/http/http-show-style-variant.service'
import { RundownService } from './app/core/abstractions/rundown.service'
import { HttpRundownService } from './app/core/services/http/http-rundown.service'
import { BasicRundownService } from './app/core/abstractions/basic-rundown.service'
import { HttpBasicRundownService } from './app/core/services/http/http-basic-rundown.service'
import { EntityParser } from './app/core/abstractions/entity-parser.service'
import { ZodEntityParser } from './app/core/parsers/zod-entity-parser.service'
import { IconService } from './app/core/abstractions/icon.service'
import { FortAwesomeIconService } from './app/core/services/http/http-icon.service'
import { RundownEntityService } from './app/core/services/models/rundown-entity.service'
import { BasicRundownEntityService } from './app/core/services/models/basic-rundown-entity.service'
import { SegmentEntityService } from './app/core/services/models/segment-entity.service'
import { PartEntityService } from './app/core/services/models/part-entity.service'
import { PieceEntityService } from './app/core/services/models/piece-entity.service'
import { RundownTimingService } from './app/core/services/rundown-timing.service'
import { RundownTimingContextStateService } from './app/core/services/rundown-timing-context-state.service'
import { TriggerStateService } from './app/core/services/trigger-state.service'
import { TriggerEventObserver } from './app/core/services/trigger-event-observer.service'
import { MacroEventObserver } from './app/core/services/macro-event-observer.service'
import { ActionEventObserver } from './app/core/services/action-event-observer.service'
import { ConfigurationEventObserver } from './app/core/services/configuration-event-observer'
import { MacroEventParser } from './app/core/abstractions/macro-event-parser'
import { ZodMacroEventParser } from './app/core/parsers/zod-macro-event-parser.service'
import { TriggerEventParser } from './app/core/abstractions/trigger-event-parser'
import { ZodTriggerEventParser } from './app/core/parsers/zod-trigger-event-parser.service'
import { ActionEventParser } from './app/core/abstractions/action-event-parser'
import { ZodActionEventParser } from './app/core/parsers/zod-action-event-parser.service'
import { ConfigurationEventParser } from './app/core/abstractions/configuration-event-parser'
import { ZodConfigurationEventParser } from './app/core/parsers/zod-configuration-event-parser.service'
import { MediaEventObserver } from './app/core/services/media-event-observer.service'
import { MediaEventParser } from './app/core/abstractions/media-event-parser'
import { ZodMediaEventParserService } from './app/core/parsers/zod-media-event-parser.service'
import { StatusMessageEventObserver } from './app/core/services/status-message-event-observer'
import { StatusMessageEventParser } from './app/core/abstractions/status-message-event-parser'
import { ZodStatusMessageEventParser } from './app/core/parsers/zod-status-message-event-parser'
import { TitleService } from './app/core/services/title-service'
import { NtpEventObserver } from './app/core/services/models/ntp-event-observer'
import { TimeService } from './app/core/abstractions/time-service'
import { NtpTimeService } from './app/core/services/ntp-time-service'
import { NtpEventParser } from './app/core/abstractions/ntp-event-parser'
import { ZodNtpEventParser } from './app/core/parsers/zod-ntp-event-parser.service'
import { EventObserver } from './app/event-system/abstractions/event-observer.service'
import { WebSocketEventObserver } from './app/event-system/services/websocket-event-observer.service'
import { RobustWebSocketFactory } from './app/event-system/factories/robust-websocket.factory'
import { IngestHttpService } from './app/settings/ingest-settings/services/ingest-http.service'
import { IngestParser } from './app/settings/ingest-settings/services/ingest-parser.service'
import { PanelConfigurationStateService } from './app/settings/panel-settings/services/panel-configuration-state.service'
import { PanelHttpService } from './app/settings/panel-settings/services/panel-http.service'
import { PanelConfigurationParser } from './app/settings/panel-settings/services/panel-configuration-parser.service'
import { PanelLayoutConfigurationParser } from './app/settings/panel-settings/services/panel-layout-configuration-parser.service'
import { PanelInputConfigurationParser } from './app/settings/panel-settings/services/panel-input-configuration-parser.service'
import { PanelInputModifierParser } from './app/settings/panel-settings/services/panel-input-modifier-parser.service'
import { PanelConfigurationEventObserver } from './app/settings/panel-settings/services/panel-configuration-event-observer.service'
import { PanelInputModifierEventObserver } from './app/settings/panel-settings/services/panel-input-modifier-event-observer.service'
import { PanelLayoutConfigurationEventObserver } from './app/settings/panel-settings/services/panel-layout-configuration-event-observer.service'
import { PanelConfigurationEventParser } from './app/settings/panel-settings/services/panel-configuration-event-parser.service'
import { PanelLayoutConfigurationEventParser } from './app/settings/panel-settings/services/panel-layout-configuration-event-parser.service'
import { PanelLayoutConfigurationStateService } from './app/settings/panel-settings/services/panel-layout-configuration-state.service'
import { PanelInputModifierStateService } from './app/settings/panel-settings/services/panel-input-modifier-state.service'
import { PanelInputModifierEventParser } from './app/settings/panel-settings/services/panel-input-modifier-event-parser.service'
import { IngestEventObserver } from './app/settings/ingest-settings/services/ingest-event-observer.service'
import { IngestEventParser } from './app/settings/ingest-settings/services/ingest-event-parser.service'
import { provideRouter } from '@angular/router'
import { PanelTypeAndModelValidatorService } from './app/settings/panel-settings/services/panel-type-and-model-validator.service'
import { PanelFormService } from './app/settings/panel-settings/services/panel-form.service'
import { SkaarhojPanelService } from './app/settings/panel-settings/services/skaarhoj-panel.service'
import { PanelInputConfigurationService } from './app/settings/panel-settings/services/panel-input-configuration.service'
import { TimelineMarkersRenderer } from './app/rundown-view/services/timeline-markers-renderer.service'

if (environment.production) {
  enableProdMode()
}

bootstrapApplication(AppComponent, {
  providers: [
    importProvidersFrom(CommonModule, BrowserModule),
    provideRouter(routes),
    DeviceDetectorService,
    provideAnimations(),
    { provide: KeyboardConfigurationService, useClass: ProducerKeyboardConfigurationService },
    { provide: KeyBindingService, useClass: TriggerProducerKeyBindingService },
    { provide: KeyBindingEventService, useClass: Tv2KeyBindingEventService },
    { provide: KeyBindingMatcher, useClass: Tv2KeyBindingMatcher },
    { provide: KeyAliasService, useClass: Tv2KeyAliasService },
    { provide: PhysicalKeyboardLayoutService, useClass: Iso102PhysicalKeyboardLayoutService },
    { provide: KeyboardKeyLabelService, useClass: Tv2KeyboardKeyLabelService },
    SystemKeyBindingFactory,
    MiniShelfCycleService,
    MiniShelfNavigationService,
    SpanningUntilSegmentEndAugmenter,
    Tv2PieceGroupService,
    Tv2PieceTooltipContentFieldService,
    { provide: Logger, useClass: Tv2LoggerService },
    { provide: ActionService, useClass: HttpActionService },
    { provide: TriggerService, useClass: HttpTriggerService },
    { provide: ActionParser, useClass: ZodActionParser },
    { provide: TriggerParser, useClass: ZodTriggerParser },
    { provide: MacroParser, useClass: ZodMacroParser },
    { provide: Tv2ActionParser, useClass: ZodTv2ActionParser },
    { provide: ConfigurationParser, useClass: ZodConfigurationParser },
    { provide: ConfigurationService, useClass: RequestCoalescingConfigurationService },
    { provide: MediaService, useClass: HttpMediaService },
    { provide: SystemInformationService, useClass: HttpSystemInformationService },
    { provide: FileDownloadService, useClass: DomFileDownloadService },
    { provide: KeyboardKeyService, useClass: ApiKeyboardKeyService },
    HttpErrorService,
    DialogService,
    DialogConfirmationService,
    ConnectionErrorService,
    Tv2OutputLayerService,
    ActionStateService,
    MacroStateService,
    MacroHttpService,
    MediaStateService,
    RundownNavigationService,
    TimerPipe,
    TranslatePlayoutContentTypePipe,
    FormatKeyboardKeysPipe,
    ActionRankService,
    KeyboardKeyComparer,
    HttpConfigurationService,
    provideHttpClient(withInterceptorsFromDi()),
    ConnectionStatusObserver,
    RundownEventObserver,
    RundownStateService,
    BasicRundownStateService,
    ShowStyleVariantStateService,
    { provide: RundownEventParser, useClass: ZodRundownEventParser },
    { provide: ShowStyleVariantService, useClass: HttpShowStyleVariantService },
    { provide: RundownService, useClass: HttpRundownService },
    { provide: BasicRundownService, useClass: HttpBasicRundownService },
    { provide: EntityParser, useClass: ZodEntityParser },
    { provide: IconService, useClass: FortAwesomeIconService },
    RundownEntityService,
    BasicRundownEntityService,
    SegmentEntityService,
    PartEntityService,
    PieceEntityService,
    RundownTimingService,
    RundownTimingContextStateService,
    TriggerStateService,
    TriggerEventObserver,
    MacroEventObserver,
    ActionEventObserver,
    ConfigurationEventObserver,
    { provide: MacroEventParser, useClass: ZodMacroEventParser },
    { provide: TriggerEventParser, useClass: ZodTriggerEventParser },
    { provide: ActionEventParser, useClass: ZodActionEventParser },
    { provide: ConfigurationEventParser, useClass: ZodConfigurationEventParser },
    MediaEventObserver,
    { provide: MediaEventParser, useClass: ZodMediaEventParserService },
    StatusMessageEventObserver,
    { provide: StatusMessageEventParser, useClass: ZodStatusMessageEventParser },
    TitleService,
    NtpEventObserver,
    { provide: TimeService, useClass: NtpTimeService },
    { provide: NtpEventParser, useClass: ZodNtpEventParser },
    { provide: EventObserver, useClass: WebSocketEventObserver },
    RobustWebSocketFactory,
    IngestHttpService,
    IngestParser,
    IngestEventParser,
    IngestEventObserver,
    PanelHttpService,
    PanelConfigurationParser,
    PanelLayoutConfigurationParser,
    PanelInputConfigurationParser,
    PanelInputModifierParser,
    PanelConfigurationEventParser,
    PanelLayoutConfigurationEventParser,
    PanelInputModifierEventParser,
    PanelConfigurationEventObserver,
    PanelInputModifierEventObserver,
    PanelLayoutConfigurationEventObserver,
    PanelConfigurationStateService,
    PanelLayoutConfigurationStateService,
    PanelInputModifierStateService,
    PanelTypeAndModelValidatorService,
    PanelFormService,
    SkaarhojPanelService,
    PanelInputConfigurationService,
    TimelineMarkersRenderer,
  ],
}).catch(error => console.error(error)) // eslint-disable-line no-console -- console.error is used here since dependency injection is not set up at this point in time.
