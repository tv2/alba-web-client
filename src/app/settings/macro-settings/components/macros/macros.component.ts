import { Component, OnInit } from '@angular/core'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { Macro } from '../../../../shared/models/macro'
import { Subject, takeUntil } from 'rxjs'
import { MacroStateService } from '../../../../core/services/macro-state.service'
import { SofieTableHeader } from '../../../../shared/components/table/table.component'

@Component({
  selector: 'sofie-macros',
  templateUrl: './macros.component.html',
  styleUrls: ['./macros.component.scss'],
})
export class MacrosComponent implements OnInit {
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize
  public macros: Macro[] = []

  public readonly headers: SofieTableHeader<Macro>[] = [
    {
      name: $localize`settings.macro.name`,
      sortCallback: (a: Macro, b: Macro): number => `${a.name}-${a.name}`.localeCompare(`${b.name}-${b.name}`),
    },
  ]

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
