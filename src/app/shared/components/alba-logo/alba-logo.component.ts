import { ChangeDetectionStrategy, Component, Input } from '@angular/core'
import { NgIf } from '@angular/common';

@Component({
    selector: 'alba-logo',
    templateUrl: './alba-logo.component.html',
    styleUrls: ['./alba-logo.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [NgIf],
})
export class AlbaLogoComponent {
  @Input()
  public text: string
}
