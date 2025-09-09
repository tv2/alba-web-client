import { AfterContentInit, Component, ContentChildren, QueryList } from '@angular/core'
import { TabComponent } from '../tab/tab.component'
import { NgFor, NgIf, NgTemplateOutlet } from '@angular/common';

@Component({
    selector: 'alba-tabs',
    templateUrl: './tabs.component.html',
    styleUrls: ['./tabs.component.scss'],
    standalone: true,
    imports: [
        NgFor,
        NgIf,
        NgTemplateOutlet,
    ],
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
