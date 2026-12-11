/** Lets non-component code (API client, auth) navigate without importing the router (avoids an import cycle). */
type Navigate = (to: string) => void;

let navigateFn: Navigate = (to) => window.location.assign(to);

export function setNavigator(fn: Navigate): void {
  navigateFn = fn;
}

export function navigate(to: string): void {
  navigateFn(to);
}
