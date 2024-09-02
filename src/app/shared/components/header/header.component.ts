import { Component, OnDestroy, OnInit } from '@angular/core'
import { Paths } from '../../../app-routing.module'
import { TitleService } from '../../../core/services/title-service'
import { Subject, takeUntil } from 'rxjs'

@Component({
  selector: 'sofie-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit, OnDestroy {
  protected title: string
  protected readonly Paths = Paths
  private readonly unsubscribeSubject: Subject<void> = new Subject<void>()

  constructor(private readonly titleService: TitleService) {}

  public ngOnInit(): void {
    this.titleService
      .subscribeToTitle()
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe(title => (this.title = title))
  }

  public ngOnDestroy(): void {
    this.unsubscribeSubject.unsubscribe()
  }
}
