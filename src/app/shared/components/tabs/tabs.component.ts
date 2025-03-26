import { AfterContentInit, Component, ContentChildren, QueryList } from '@angular/core'
import { TabComponent } from '../tab/tab.component'

@Component({
  selector: 'sofie-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss'],
})
export class TabsComponent implements AfterContentInit {
  @ContentChildren(TabComponent) protected tabs: QueryList<TabComponent>
  protected selectedTab: TabComponent

  public ngAfterContentInit(): void {
    this.selectTab(this.tabs.first)
  }

  public selectTab(selectedTab: TabComponent): void {
    this.selectedTab = selectedTab
  }

  public isActiveTab(tab: TabComponent): boolean {
    return this.selectedTab === tab
  }
}
