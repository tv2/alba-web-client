import { ComponentFixture, TestBed } from '@angular/core/testing'
import { SettingsComponent } from './settings.component'
import { HeaderComponent } from '../../../shared/components/header/header.component'
import { NotificationPopupContainerComponent } from '../../../shared/components/notification-popup-container/notification-popup-container.component'
import { SettingsMenuComponent } from '../settings-menu/settings-menu.component'
import { RouterOutlet } from '@angular/router'
import { MockComponents, MockDirective } from 'ng-mocks'

describe('SettingsComponent', () => {
  it('should create', async () => {
    const component = await configureTestBed()
    expect(component).toBeTruthy()
  })
})

async function configureTestBed(): Promise<SettingsComponent> {
  await TestBed.configureTestingModule({
    imports: [SettingsComponent, MockComponents(HeaderComponent, NotificationPopupContainerComponent, SettingsMenuComponent), MockDirective(RouterOutlet)],
    providers: [],
  }).compileComponents()

  const fixture: ComponentFixture<SettingsComponent> = TestBed.createComponent(SettingsComponent)
  return fixture.componentInstance
}
