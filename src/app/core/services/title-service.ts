import { BehaviorSubject, Observable } from 'rxjs'
import { Title } from '@angular/platform-browser'
import { Injectable } from '@angular/core'

@Injectable()
export class TitleService {
  private readonly titleSubject: BehaviorSubject<string>

  constructor(private readonly title: Title) {
    this.titleSubject = new BehaviorSubject<string>(this.title.getTitle())
  }

  public subscribeToTitle(): Observable<string> {
    return this.titleSubject.asObservable()
  }

  public setTitle(title: string): void {
    this.title.setTitle(title)
    this.titleSubject.next(title)
  }
}
