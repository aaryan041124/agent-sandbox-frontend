import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { filter } from 'rxjs';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './app.html',
})
export class App {
  protected readonly auth = inject(AuthService);
  private readonly title = inject(Title);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Screen-reader announcement of the new page after each navigation. */
  protected readonly announcement = signal('');

  constructor() {
    inject(Router)
      .events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        // wait for the new page to render, then move focus to its heading (WCAG 2.4.3 / 4.1.3)
        setTimeout(() => {
          const h1 = this.host.nativeElement.querySelector<HTMLElement>('main h1');
          h1?.setAttribute('tabindex', '-1');
          h1?.focus({ preventScroll: false });
          this.announcement.set(this.title.getTitle());
        }, 50);
      });
  }

  protected focusMain(event: Event): void {
    event.preventDefault();
    const main = document.getElementById('main');
    main?.focus();
  }
}
