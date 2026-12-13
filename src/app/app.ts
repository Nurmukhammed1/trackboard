import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Root component. Everything visible is decided by the router (login page or the app shell). */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {}
