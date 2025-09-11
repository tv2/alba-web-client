import { ChangeDetectionStrategy, Component, Input } from '@angular/core'

@Component({
  selector: 'alba-logo',
  templateUrl: './alba-logo.component.html',
  styleUrls: ['./alba-logo.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
})
export class AlbaLogoComponent {
  @Input()
  public text: string
}
