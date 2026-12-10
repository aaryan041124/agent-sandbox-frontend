import { Routes } from '@angular/router';
import { authGuard, stepGuard } from './core/guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'signin' },
  {
    path: 'signin',
    title: 'Sign in – Insurance enrolment',
    loadComponent: () => import('./pages/signin/signin').then((m) => m.SignInPage),
  },
  {
    path: 'personal-info',
    title: 'Personal information – Insurance enrolment',
    canActivate: [stepGuard('personal-info')],
    loadComponent: () => import('./pages/personal-info/personal-info').then((m) => m.PersonalInfoPage),
  },
  {
    path: 'coverage',
    title: 'Coverage – Insurance enrolment',
    canActivate: [stepGuard('coverage')],
    loadComponent: () => import('./pages/coverage/coverage').then((m) => m.CoveragePage),
  },
  {
    path: 'beneficiary',
    title: 'Beneficiaries – Insurance enrolment',
    canActivate: [stepGuard('beneficiary')],
    loadComponent: () => import('./pages/beneficiary/beneficiary').then((m) => m.BeneficiaryPage),
  },
  {
    path: 'review',
    title: 'Review – Insurance enrolment',
    canActivate: [stepGuard('review')],
    loadComponent: () => import('./pages/review/review').then((m) => m.ReviewPage),
  },
  {
    path: 'confirmation',
    title: 'Confirmation – Insurance enrolment',
    canActivate: [authGuard, stepGuard('confirmation')],
    loadComponent: () => import('./pages/confirmation/confirmation').then((m) => m.ConfirmationPage),
  },
  {
    path: 'signout',
    title: 'Signed out – Insurance enrolment',
    loadComponent: () => import('./pages/signout/signout').then((m) => m.SignOutPage),
  },
  { path: '**', redirectTo: 'signin' },
];
