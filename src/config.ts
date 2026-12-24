/**
 * Build-time config. HOME_URL is where "back" navigates to — set VITE_HOME_URL
 * to the client app's homepage and rebuild. Single read point.
 */
export const HOME_URL: string = import.meta.env.VITE_HOME_URL || "/";
