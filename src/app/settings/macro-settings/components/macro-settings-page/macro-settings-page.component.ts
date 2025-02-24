import { Component, OnInit } from '@angular/core'
// import { Icon, IconSize } from '../../../../shared/enums/icon'
import { Macro } from '../../../../shared/models/macro'
import { Subject, takeUntil } from 'rxjs'
import { MacroStateService } from '../../../../core/services/macro-state.service'
// import { MacroStateService } from '../../../../core/services/macro-state.service'

@Component({
  selector: 'sofie-macro-settings-page',
  templateUrl: './macro-settings-page.component.html',
  styleUrls: ['./macro-settings-page.component.scss'],
})
export class MacroSettingsPageComponent implements OnInit {
  // private readonly Icon = Icon
  // private readonly IconSize = IconSize
  public macros: Macro[] = []

  constructor(private readonly macroStateService: MacroStateService) {}

  public ngOnInit(): void {
    this.subscribeForMacroObservable()
  }

  private readonly unsubscribeSubject: Subject<void> = new Subject()

  private subscribeForMacroObservable(): void {
    this.macroStateService
      .getMacroObservable()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe(macros => (this.macros = macros))
  }
}
