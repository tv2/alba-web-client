import { Component, OnDestroy, OnInit } from '@angular/core'
import { Paths } from '../../../app-routing.module'
import { TitleService } from '../../../core/services/title-service'
import { Subject, takeUntil } from 'rxjs'
import { RouterLink } from '@angular/router';
import { AlbaLogoComponent } from '../alba-logo/alba-logo.component';
import { SpacerComponent } from '../spacer/spacer.component';

@Component({
    selector: 'alba-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
    standalone: true,
    imports: [
        RouterLink,
        AlbaLogoComponent,
        SpacerComponent,
    ],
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
