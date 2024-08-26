import { Component, HostBinding, HostListener } from '@angular/core'

@Component({
  selector: 'sofie-unfocused',
  templateUrl: './unfocused.component.html',
  styleUrls: ['./unfocused.component.scss'],
})
export class UnfocusedComponent {
  @HostBinding('class.unfocused')
  protected isUnfocused: boolean = false
  protected readonly outOfFocusMessage: string = $localize`global.focus.out-of-focus`

  @HostListener('window:blur')
  public onFocusRemoved(): void {
    this.isUnfocused = true
  }

  @HostListener('window:focus')
  public onFocus(): void {
    this.isUnfocused = false
  }
}
