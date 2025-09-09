import { Component, Input } from '@angular/core'

@Component({
    selector: 'alba-page',
    templateUrl: './page.component.html',
    styleUrls: ['./page.component.scss'],
    standalone: true,
})
export class PageComponent {
  @Input()
  public pageTitle: string
}
