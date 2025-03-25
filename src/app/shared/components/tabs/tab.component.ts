import { Component, ContentChild, Input, TemplateRef } from '@angular/core'

@Component({
  selector: 'sofie-tab',
  template: '',
})
export class TabComponent {
  @Input()
  public tabTitle!: string
  @Input() public active: boolean = false
  @ContentChild(TemplateRef) public template!: TemplateRef<never>
}
