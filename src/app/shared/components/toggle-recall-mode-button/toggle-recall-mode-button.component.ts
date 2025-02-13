import { Component, Input } from '@angular/core'
import { Icon, IconSize } from '../../enums/icon'
import { RundownTakeMode } from '../../../core/enums/rundown-take-mode'
import { Rundown } from '../../../core/models/rundown'
import { RundownService } from '../../../core/abstractions/rundown.service'

@Component({
  selector: 'sofie-toggle-recall-mode-button',
  templateUrl: './toggle-recall-mode-button.component.html',
  styleUrls: ['./toggle-recall-mode-button.component.scss'],
})
export class ToggleRecallModeButtonComponent {
  public readonly Icon = Icon
  public readonly IconSize = IconSize

  @Input() public rundown: Rundown

  constructor(private readonly rundownService: RundownService) {}

  private getToggledTakeMode(): RundownTakeMode {
    return this.rundown.takeMode === RundownTakeMode.STANDARD ? RundownTakeMode.RECALL : RundownTakeMode.STANDARD
  }

  public toggleRecallMode(): void {
    this.rundownService.setTakeMode(this.rundown.id, this.getToggledTakeMode()).subscribe()
  }

  protected readonly RundownTakeMode = RundownTakeMode
}
