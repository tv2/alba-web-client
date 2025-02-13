import { ChangeDetectionStrategy, Component, Input } from '@angular/core'
import { RundownTakeMode } from '../../../core/enums/rundown-take-mode'

@Component({
  selector: 'sofie-mode-activation-bar',
  templateUrl: 'mode-activation-bar.component.html',
  styleUrls: ['./mode-activation-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModeActivationBarComponent {
  @Input() public takeMode: RundownTakeMode

  public getTakeModeText(): string {
    if (this.takeMode === RundownTakeMode.RECALL) {
      return $localize`mode-activation-bar.recall-activated`
    }
    return ''
  }
}
