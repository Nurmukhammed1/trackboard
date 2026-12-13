import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Sidebar } from '../sidebar/sidebar';

/** Layout of the signed-in part of the app: sidebar on the left, current feature page on the right. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Sidebar],
  template: `
    <app-sidebar />
    <main class="main">
      <router-outlet />
    </main>
  `,
  styles: `
    :host {
      display: flex;
      height: 100vh;
    }
    .main {
      flex: 1;
      min-width: 0;
      overflow: auto;
    }
  `,
})
export class Shell {}
