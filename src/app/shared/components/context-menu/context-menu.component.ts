import { Component, Input } from '@angular/core'
import { ContextMenuOption } from '../../models/context-menu-option'
import { CdkMenu, CdkMenuGroup, CdkMenuItem } from '@angular/cdk/menu';
import { NgIf, NgFor } from '@angular/common';

@Component({
    selector: 'alba-context-menu',
    templateUrl: './context-menu.component.html',
    styleUrls: ['./context-menu.component.scss'],
    standalone: true,
    imports: [
        CdkMenu,
        NgIf,
        CdkMenuGroup,
        NgFor,
        CdkMenuItem,
    ],
})
export class ContextMenuComponent {
  @Input()
  public contextMenuOptions: ContextMenuOption[]

  @Input()
  public contextMenuHeader?: string
}
