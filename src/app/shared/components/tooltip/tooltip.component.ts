import { Component, ElementRef, HostBinding, TemplateRef } from '@angular/core'
import { NgTemplateOutlet } from '@angular/common';

@Component({
    selector: 'alba-tooltip',
    templateUrl: './tooltip.component.html',
    styleUrls: ['./tooltip.component.scss'],
    standalone: true,
    imports: [NgTemplateOutlet],
})
export class TooltipComponent {
  @HostBinding('style.top.px')
  public topPositionInPixels: number = 0

  @HostBinding('style.left.px')
  public leftPositionInPixels: number = 0

  public templateRef: TemplateRef<unknown>

  constructor(private readonly elementRef: ElementRef) {}

  public getWidthInPixels(): number {
    return this.elementRef.nativeElement.offsetWidth
  }
}
