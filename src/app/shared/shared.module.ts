import { NgModule } from '@angular/core'
import { HeaderComponent } from './components/header/header.component'
import { CommonModule } from '@angular/common'
import { ConfirmationDialogComponent } from './components/confirmation-dialog/confirmation-dialog.component'
import { DialogService } from './services/dialog.service'
import { ConnectionErrorService } from './services/connection-error.service'
import { Tv2OutputLayerService } from './services/tv2-output-layer.service'
import { MinimumPipe } from './pipes/minimum.pipe'
import { MaximumPipe } from './pipes/maximum.pipe'
import { AlbaLogoComponent } from './components/alba-logo/alba-logo.component'
import { SpacerComponent } from './components/spacer/spacer.component'
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome'
import { IconButtonComponent } from './components/icon-button/icon-button.component'
import { DraggableShelfComponent } from './components/draggable-shelf/draggable-shelf.component'
import { ActionService } from './abstractions/action.service'
import { HttpActionService } from './services/http/http-action.service'
import { ContextMenuComponent } from './components/context-menu/context-menu.component'
import { CdkMenuModule } from '@angular/cdk/menu'
import { ActionStateService } from './services/action-state.service'
import { ActionParser } from './abstractions/action-parser.service'
import { ZodActionParser } from './services/zod-action-parser.service'
import { Tv2ActionParser } from './abstractions/tv2-action-parser.service'
import { ZodTv2ActionParser } from './services/zod-tv2-action-parser.service'
import { RundownNavigationService } from './services/rundown-navigation.service'
import { TimerPipe } from './pipes/timer/timer.pipe'
import { TriggerService } from './abstractions/trigger.service'
import { HttpTriggerService } from './services/http/http-trigger.service'
import { TriggerParser } from './abstractions/trigger-parser.service'
import { ZodTriggerParser } from './services/zod-trigger-parser.service'
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'
import { HttpErrorService } from './services/http/http-error.service'
import { Logger } from '../core/abstractions/logger.service'
import { Tv2LoggerService } from '../core/services/tv2-logger.service'
import { ConfigurationService } from './services/configuration.service'
import { HttpConfigurationService } from './services/http/http-configuration-service'
import { MediaService } from './services/media.service'
import { HttpMediaService } from './services/http/http-media.service'
import { MediaStateService } from './services/media-state.service'
import { LoadingComponent } from './components/loading/loading.component'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { ButtonComponent } from './components/button/button.component'
import { FormatKeyboardKeysPipe } from './pipes/format-keyboard-keys.pipe'
import { SystemInformationService } from './services/system-information.service'
import { HttpSystemInformationService } from './services/http/http-system-information.service'
import { TooltipComponent } from './components/tooltip/tooltip.component'
import { ConfigurationParser } from './abstractions/configuration-parser.service'
import { ZodConfigurationParser } from './services/zod-configuration-parser.service'
import { RouterModule } from '@angular/router'
import { NotificationPanelComponent } from './components/notification-panel/notification-panel.component'
import { NotificationCardComponent } from './components/notification-card/notification-card.component'
import { NotificationPopupContainerComponent } from './components/notification-popup-container/notification-popup-container.component'
import { NotificationIconComponent } from './components/notification-icon/notification-icon.component'
import { TranslatePlayoutContentTypePipe } from './pipes/translate-action-type.pipe'
import { CardComponent } from './components/card/card.component'
import { TableComponent } from './components/table/table.component'
import { PlayoutContentColorClassPipe } from './pipes/playout-content-color-class.pipe'
import { SidebarContainerComponent } from './components/sidebar-container/sidebar-container.component'
import { TextInputComponent } from './components/text-input/text-input.component'
import { NumberInputComponent } from './components/number-input/number-input.component'
import { ButtonGroupComponent } from './components/button-group/button-group.component'
import { MultiSelectComponent } from './components/multi-select/multi-select.component'
import { DomFileDownloadService } from './services/dom-file-download.service'
import { FileDownloadService } from './abstractions/file-download.service'
import { JsonImportButtonComponent } from './components/json-import-button/json-import-button.component'
import { JsonExportButtonComponent } from './components/json-export-button/json-export-button.component'
import { CheckboxComponent } from './components/checkbox/checkbox.component'
import { EmptyTableComponent } from './components/empty-table/empty-table.component'
import { SelectComponent } from './components/select/select.component'
import { KeyboardInputComponent } from './components/keyboard-input/keyboard-input.component'
import { ActionBoxComponent } from './components/action-box/action-box.component'
import { RoundedBoxComponent } from './components/rounded-box/rounded-box.component'
import { RowComponent } from './components/row/row.component'
import { ColumnComponent } from './components/column/column.component'
import { PageComponent } from './components/page/page.component'
import { TooltipDirective } from './directives/tooltip.directive'
import { TextTooltipComponent } from './components/text-tooltip/text-tooltip.component'
import { ErrorMessageComponent } from './components/error-message/error-message.component'
import { RequiredMarkComponent } from './components/required-mark/required-mark.component'
import { DialogConfirmationService } from './services/dialog-confirmation.service'
import { ActionSelectorComponent } from './components/action-selector/action-selector.component'
import { VideoHoverScrubComponent } from './components/video-hover-scrub/video-hover-scrub.component'
import { ColorPickerComponent } from './components/color-picker/color-picker.component'
import { NgxColorsModule } from 'ngx-colors'
import { ActionRankService } from './services/action-rank.service'
import { MatDialogModule } from '@angular/material/dialog'
import { ActionPickerComponent } from './components/action-picker/action-picker.component'
import { SlideToggleComponent } from './components/slide-toggle/slide-toggle.component'
import { MatSlideToggleModule } from '@angular/material/slide-toggle'
import { ZodMacroParser } from './services/zod-macro-parser.service'
import { MacroStateService } from '../core/services/macro-state.service'
import { MacroParser } from './abstractions/macro-parser.service'
import { MacroPickerComponent } from './components/macro-picker/macro-picker.component'
import { MacroHttpService } from './services/http/macro-http.service'
import { TabComponent } from './components/tab/tab.component'
import { TabsComponent } from './components/tabs/tabs.component'
import { PillComponent } from './components/pill/pill.component'
import { ApiKeyboardKeyService } from './services/api-keyboard-key.service'
import { KeyboardKeyComparer } from './services/keyboard-key-comparer.service'
import { KeyboardKeyService } from './services/keyboard-key.service'
import { UnderDevelopmentBannerComponent } from './components/banner/under-development-banner.component'
import { RequestCoalescingConfigurationService } from './services/request-coalescing-configuration.service'

@NgModule({
    exports: [
        CommonModule,
        HeaderComponent,
        MinimumPipe,
        TranslatePlayoutContentTypePipe,
        MaximumPipe,
        FormatKeyboardKeysPipe,
        TimerPipe,
        AlbaLogoComponent,
        SpacerComponent,
        IconButtonComponent,
        DraggableShelfComponent,
        ContextMenuComponent,
        LoadingComponent,
        CheckboxComponent,
        ReactiveFormsModule,
        FormsModule,
        ButtonComponent,
        TooltipComponent,
        NotificationPopupContainerComponent,
        NotificationPanelComponent,
        NotificationIconComponent,
        CardComponent,
        TableComponent,
        RoundedBoxComponent,
        PlayoutContentColorClassPipe,
        ButtonGroupComponent,
        MultiSelectComponent,
        JsonImportButtonComponent,
        JsonExportButtonComponent,
        TextInputComponent,
        NumberInputComponent,
        SidebarContainerComponent,
        EmptyTableComponent,
        SelectComponent,
        KeyboardInputComponent,
        ActionBoxComponent,
        RowComponent,
        PageComponent,
        TooltipDirective,
        TextTooltipComponent,
        ActionSelectorComponent,
        ErrorMessageComponent,
        RequiredMarkComponent,
        VideoHoverScrubComponent,
        ColorPickerComponent,
        ColumnComponent,
        ActionPickerComponent,
        SlideToggleComponent,
        MacroPickerComponent,
        TabComponent,
        TabsComponent,
        PillComponent,
        UnderDevelopmentBannerComponent,
    ],
    imports: [CommonModule, MatDialogModule, FontAwesomeModule, CdkMenuModule, ReactiveFormsModule, FormsModule, RouterModule, NgxColorsModule, MatSlideToggleModule, HeaderComponent,
        ConfirmationDialogComponent,
        MinimumPipe,
        MaximumPipe,
        TranslatePlayoutContentTypePipe,
        FormatKeyboardKeysPipe,
        AlbaLogoComponent,
        SpacerComponent,
        IconButtonComponent,
        DraggableShelfComponent,
        ContextMenuComponent,
        TimerPipe,
        LoadingComponent,
        CheckboxComponent,
        ButtonComponent,
        TooltipComponent,
        NotificationPopupContainerComponent,
        NotificationCardComponent,
        NotificationPanelComponent,
        NotificationCardComponent,
        NotificationIconComponent,
        CardComponent,
        TableComponent,
        RoundedBoxComponent,
        PlayoutContentColorClassPipe,
        SidebarContainerComponent,
        TextInputComponent,
        NumberInputComponent,
        ButtonGroupComponent,
        MultiSelectComponent,
        JsonImportButtonComponent,
        JsonExportButtonComponent,
        EmptyTableComponent,
        SelectComponent,
        KeyboardInputComponent,
        ActionBoxComponent,
        RowComponent,
        ColumnComponent,
        PageComponent,
        TooltipDirective,
        TextTooltipComponent,
        ActionSelectorComponent,
        ErrorMessageComponent,
        RequiredMarkComponent,
        VideoHoverScrubComponent,
        ColorPickerComponent,
        ActionPickerComponent,
        SlideToggleComponent,
        MacroPickerComponent,
        TabComponent,
        TabsComponent,
        PillComponent,
        UnderDevelopmentBannerComponent],
    providers: [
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
    ],
})
export class SharedModule {}
