import { Component, ContentChild, Input, TemplateRef } from '@angular/core'

@Component({
  selector: 'sofie-tab',
  template: '',
})
export class TabComponent {
  @Input() public title: string
  @ContentChild(TemplateRef) public template: TemplateRef<never>
}
