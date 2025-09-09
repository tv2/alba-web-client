import { Component } from '@angular/core'
import { SettingsPath } from 'src/app/settings/settings-routing.module'
import { NgFor, NgIf } from '@angular/common';
import { RouterLinkActive, RouterLink } from '@angular/router';

interface MenuItem {
  name: string
  routerLink: string[]
  shouldShowSubItems?: () => boolean
  subItems?: MenuItem[]
}

@Component({
    selector: 'alba-settings-menu',
    templateUrl: './settings-menu.component.html',
    styleUrls: ['./settings-menu.component.scss'],
    standalone: true,
    imports: [
        NgFor,
        RouterLinkActive,
        RouterLink,
        NgIf,
    ],
})
export class SettingsMenuComponent {
  public menuItems: MenuItem[] = [
    {
      name: $localize`settings.keyboard-mappings.title`,
      routerLink: [SettingsPath.KEYBOARD_MAPPINGS],
    },
    {
      name: $localize`settings.shelf.label`,
      routerLink: [SettingsPath.SHELF],
    },
    {
      name: $localize`settings.panel.label`,
      routerLink: [SettingsPath.PANEL],
    },
    {
      name: $localize`settings.macros.label`,
      routerLink: [SettingsPath.MACROS],
    },
    {
      name: $localize`settings.ingest.label`,
      routerLink: [SettingsPath.INGEST],
    },
    {
      name: $localize`settings.sofie-settings.label`,
      routerLink: [SettingsPath.SOFIE_SETTINGS],
    },
  ]
}
