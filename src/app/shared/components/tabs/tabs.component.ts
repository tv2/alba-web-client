import { AfterContentInit, Component, ContentChildren, Input, QueryList } from '@angular/core'
import { TabComponent } from './tab.component'

@Component({
  selector: 'sofie-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss'],
})
export class TabsComponent implements AfterContentInit {
  @ContentChildren(TabComponent) protected tabs!: QueryList<TabComponent>

  @Input()
  public tabTitle: string

  public ngAfterContentInit(): void {
    const activeTab = this.tabs.find(tab => tab.active) || this.tabs.first
    if (activeTab) {
      this.selectTab(activeTab)
    }
  }

  public selectTab(selectedTab: TabComponent): void {
    this.tabs.forEach(tab => (tab.active = false))
    selectedTab.active = true
  }
}
