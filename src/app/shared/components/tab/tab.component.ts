import { Component, ContentChild, Input, TemplateRef } from '@angular/core'

@Component({
    selector: 'alba-tab',
    template: '',
    standalone: true,
})
export class TabComponent {
  @Input() public title: string
  @ContentChild(TemplateRef) public template: TemplateRef<never>
}
