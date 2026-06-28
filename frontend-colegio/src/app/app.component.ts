import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <a class="skip-link" href="#contenido-principal">Ir al contenido principal</a>
    <router-outlet />
  `,
  styles: [':host { display: block; height: 100%; min-height: 100dvh; }'],
})
export class AppComponent {}
