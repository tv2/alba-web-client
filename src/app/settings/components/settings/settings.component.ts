import { Component } from '@angular/core'
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { NotificationPopupContainerComponent } from '../../../shared/components/notification-popup-container/notification-popup-container.component';
import { SettingsMenuComponent } from '../settings-menu/settings-menu.component';
import { RouterOutlet } from '@angular/router';

@Component({
    selector: 'alba-settings',
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.scss'],
    standalone: true,
    imports: [
        HeaderComponent,
        NotificationPopupContainerComponent,
        SettingsMenuComponent,
        RouterOutlet,
    ],
})
export class SettingsComponent {}
