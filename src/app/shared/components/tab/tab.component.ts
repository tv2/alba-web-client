import { Component, ContentChild, Input, TemplateRef } from '@angular/core'

@Component({
  selector: 'sofie-tab',
  templateUrl: './tab.component.html',
})
export class TabComponent {
  @Input() public title: string
  @ContentChild(TemplateRef) public template!: TemplateRef<never>
}
