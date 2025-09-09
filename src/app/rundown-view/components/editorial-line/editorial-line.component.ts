import { Component, HostBinding, Input } from '@angular/core'

@Component({
    selector: 'alba-editorial-line',
    template: '',
    styleUrls: ['./editorial-line.component.scss'],
    standalone: true,
})
export class EditorialLineComponent {
  @Input()
  public expectedDurationInMs: number

  @Input()
  public pixelsPerSecond: number

  @Input()
  public offsetInMs: number

  @HostBinding('style.left.px')
  public get left(): number {
    return Math.ceil(((this.expectedDurationInMs - this.offsetInMs) * this.pixelsPerSecond) / 1000)
  }
}
