import { ChangeDetectionStrategy, Component, Input } from '@angular/core'
import { Rundown } from '../../../core/models/rundown'
import { TakeMode } from '../../../core/enums/take-mode'

@Component({
    selector: 'alba-take-mode-status-bar',
    templateUrl: 'take-mode-status-bar.component.html',
    styleUrls: ['./take-mode-status-bar.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
})
export class TakeModeStatusBarComponent {
  @Input() public rundown: Rundown

  public getTakeModeText(): string {
    return this.rundown.takeMode === TakeMode.RECALL ? $localize`take-mode-status-bar.recall-activated.message` : ''
  }

  public getTakeModeClass(): 'recall p-4' | 'standard' {
    return this.rundown.takeMode === TakeMode.RECALL ? 'recall p-4' : 'standard'
  }
}
