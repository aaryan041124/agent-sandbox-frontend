import { redirect, type RouteObject } from 'react-router';
import { App, type RouteHandle } from './App';
import { stepLoader } from './core/guards';

const t = (title: string): RouteHandle => ({ title: `${title} – Insurance enrolment` });

/** Same paths, titles, guards and lazy loading as the Angular app.routes.ts. */
export const routes: RouteObject[] = [
  {
    element: <App />,
    HydrateFallback: () => null,
    children: [
      { index: true, loader: () => redirect('/signin') },
      {
        path: 'signin',
        handle: t('Sign in'),
        lazy: () => import('./pages/SignIn').then((m) => ({ Component: m.SignInPage })),
      },
      {
        path: 'personal-info',
        handle: t('Personal information'),
        loader: stepLoader('personal-info'),
        lazy: () => import('./pages/PersonalInfo').then((m) => ({ Component: m.PersonalInfoPage })),
      },
      {
        path: 'coverage',
        handle: t('Coverage'),
        loader: stepLoader('coverage'),
        lazy: () => import('./pages/Coverage').then((m) => ({ Component: m.CoveragePage })),
      },
      {
        path: 'beneficiary',
        handle: t('Beneficiaries'),
        loader: stepLoader('beneficiary'),
        lazy: () => import('./pages/Beneficiary').then((m) => ({ Component: m.BeneficiaryPage })),
      },
      {
        path: 'review',
        handle: t('Review'),
        loader: stepLoader('review'),
        lazy: () => import('./pages/Review').then((m) => ({ Component: m.ReviewPage })),
      },
      {
        path: 'confirmation',
        handle: t('Confirmation'),
        loader: stepLoader('confirmation'),
        lazy: () => import('./pages/Confirmation').then((m) => ({ Component: m.ConfirmationPage })),
      },
      {
        path: 'signout',
        handle: t('Signed out'),
        lazy: () => import('./pages/SignOut').then((m) => ({ Component: m.SignOutPage })),
      },
      { path: '*', loader: () => redirect('/signin') },
    ],
  },
];
