import { Component, HostBinding, HostListener } from '@angular/core'

@Component({
    selector: 'alba-unfocused',
    templateUrl: './unfocused.component.html',
    styleUrls: ['./unfocused.component.scss'],
    standalone: true,
})
export class UnfocusedComponent {
  public marginTop: number = window.innerHeight / 2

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

  @HostListener('window:resize')
  public onResize(): void {
    this.marginTop = this.getCenterPositionForLabel()
  }

  public getCenterPositionForLabel(): number {
    const isWindowHeightLargerThanCurrentScreenHeight: boolean = window.innerHeight > window.screen.availHeight
    if (!isWindowHeightLargerThanCurrentScreenHeight) {
      return window.innerHeight / 2
    }
    return window.screen.availHeight / 2
  }
}
