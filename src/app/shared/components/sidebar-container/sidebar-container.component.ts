import { Component, Input } from '@angular/core'

@Component({
    selector: 'alba-sidebar-container',
    templateUrl: './sidebar-container.component.html',
    styleUrls: ['./sidebar-container.component.scss'],
    standalone: true,
})
export class SidebarContainerComponent {
  @Input() public title: string
}
