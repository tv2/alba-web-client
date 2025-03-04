import { Component } from '@angular/core';
import { Paths } from '../../../app-routing.module'

@Component({
  selector: 'sofie-standalone-action-shelf',
  templateUrl: './standalone-action-shelf.component.html',
  styleUrls: ['./standalone-action-shelf.component.scss']
})
export class StandaloneActionShelfComponent {

  protected readonly Paths = Paths
}
