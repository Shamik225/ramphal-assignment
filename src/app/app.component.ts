import { Component } from '@angular/core';
import { interval, map, Observable, startWith } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  isDark: boolean = true;

  currentTime: Observable<string> = interval(1000).pipe(
    startWith(0),
    map(() => new Date().toUTCString().slice(0, 25) + ' UTC')
  );

  toggleTheme(): void {
    this.isDark = !this.isDark;
    document.documentElement.setAttribute('data-theme', this.isDark ? 'dark' : 'light');
  }
}
