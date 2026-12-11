import type { Enrollment } from './models';
import { createStore } from './store';

/** The signed-in user's enrolment as last returned by the API (shared by the pages). */
export const enrollmentStore = createStore<Enrollment | null>(null);
