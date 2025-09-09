import { Component } from '@angular/core'
import { PageComponent } from '../../../../shared/components/page/page.component';
import { MacrosComponent } from '../macros/macros.component';

@Component({
    selector: 'alba-macro-settings-page',
    templateUrl: './macro-settings-page.component.html',
    styleUrls: ['./macro-settings-page.component.scss'],
    standalone: true,
    imports: [PageComponent, MacrosComponent],
})
export class MacroSettingsPageComponent {}
