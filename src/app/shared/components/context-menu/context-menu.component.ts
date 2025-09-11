import { Component, Input } from '@angular/core'
import { ContextMenuOption } from '../../models/context-menu-option'
import { CdkMenu, CdkMenuGroup, CdkMenuItem } from '@angular/cdk/menu'

@Component({
  selector: 'alba-context-menu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['./context-menu.component.scss'],
  imports: [CdkMenu, CdkMenuGroup, CdkMenuItem],
})
export class ContextMenuComponent {
  @Input()
  public contextMenuOptions: ContextMenuOption[]

  @Input()
  public contextMenuHeader?: string
}
