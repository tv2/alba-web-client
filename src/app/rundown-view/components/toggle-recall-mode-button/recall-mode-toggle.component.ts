import { Component, Input } from '@angular/core'
import { Icon, IconSize } from '../../../shared/enums/icon'
import { TakeMode } from '../../../core/enums/take-mode'
import { Rundown } from '../../../core/models/rundown'
import { RundownService } from '../../../core/abstractions/rundown.service'
import { TooltipDirective } from '../../../shared/directives/tooltip.directive';
import { SlideToggleComponent } from '../../../shared/components/slide-toggle/slide-toggle.component';
import { TextTooltipComponent } from '../../../shared/components/text-tooltip/text-tooltip.component';

@Component({
    selector: 'alba-recall-mode-toggle',
    templateUrl: './recall-mode-toggle.component.html',
    standalone: true,
    imports: [
        TooltipDirective,
        SlideToggleComponent,
        TextTooltipComponent,
    ],
})
export class RecallModeToggleComponent {
  protected readonly RundownTakeMode = TakeMode
  public readonly Icon = Icon
  public readonly IconSize = IconSize

  @Input() public rundown: Rundown

  constructor(private readonly rundownService: RundownService) {}

  public toggleRecallMode(): void {
    this.rundownService.setTakeMode(this.rundown.id, this.getToggledTakeMode()).subscribe()
  }

  private getToggledTakeMode(): TakeMode {
    return this.rundown.takeMode === TakeMode.STANDARD ? TakeMode.RECALL : TakeMode.STANDARD
  }

  public getTakeModeClass(): 'recall' | 'standard' {
    return this.rundown.takeMode === TakeMode.RECALL ? 'recall' : 'standard'
  }
}
