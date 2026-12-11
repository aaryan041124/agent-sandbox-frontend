import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-signout',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card card--narrow">
      <h1>You have been signed out</h1>
      <p class="lead">For your security, your session has ended and no personal details are kept in this browser.</p>
      <a class="btn btn--primary btn--block" routerLink="/signin">Sign in again</a>
    </div>
  `,
})
export class SignOutPage {}
