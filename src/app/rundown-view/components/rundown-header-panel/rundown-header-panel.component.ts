import { ChangeDetectionStrategy, Component, Input } from '@angular/core'

@Component({
    selector: 'alba-rundown-header-panel',
    templateUrl: './rundown-header-panel.component.html',
    styleUrls: ['./rundown-header-panel.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
})
export class RundownHeaderPanelComponent {
  @Input()
  public label: string
}
