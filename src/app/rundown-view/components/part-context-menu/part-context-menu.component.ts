import { Component, Input } from '@angular/core'
import { Part } from '../../../core/models/part'
import { ContextMenuOption } from '../../../shared/models/context-menu-option'
import { RundownService } from '../../../core/abstractions/rundown.service'
import { ContextMenuComponent } from '../../../shared/components/context-menu/context-menu.component';

@Component({
    selector: 'alba-part-context-menu',
    templateUrl: './part-context-menu.component.html',
    standalone: true,
    imports: [ContextMenuComponent],
})
export class PartContextMenuComponent {
  @Input()
  public part: Part

  @Input()
  public rundownId: string

  public readonly contextMenuOptions: ContextMenuOption[] = [
    {
      label: 'Set part as next',
      contextAction: (): void => this.setPartAsNext(),
    },
  ]

  constructor(private readonly rundownService: RundownService) {}

  private setPartAsNext(): void {
    this.rundownService.setNext(this.rundownId, this.part.segmentId, this.part.id).subscribe()
  }
}
