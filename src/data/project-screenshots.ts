const EV_CHARGING_SCREENSHOTS_DIR = "/assets/projects-screenshots/ev-charging-orchestration-platform";

export type ProjectScreenshotGallery = {
  id: string;
  cover: string;
  images: string[];
};

const src = (file: string) => `${EV_CHARGING_SCREENSHOTS_DIR}/${file}`;

/**
 * Mobile app screenshots, in user-flow order:
 * startup/directions, register/login, profile, booking, booking payment,
 * wallet/debt, charging session, notifications.
 */
const APP_SCREENSHOTS = [
  "app-01-startup-directions.jpg",
  "app-02-register-login.jpg",
  "app-03-profile.jpg",
  "app-04-booking.jpg",
  "app-05-booking-payment.jpg",
  "app-06-wallet-debt.jpg",
  "app-07-charging-session.jpg",
  "app-08-notifications.jpg",
].map(src);

/**
 * Web admin screenshots, in navigation order:
 * sign-in, dashboard, stations, sessions, bookings, payments, customers,
 * staff, maintenance & incidents, reports, staff dashboard,
 * assigned stations.
 */
const ADMIN_SCREENSHOTS = [
  "admin-00-auth.png",
  "admin-01-dashboard.jpg",
  "admin-02-stations.jpg",
  "admin-03-sessions.jpg",
  "admin-04-bookings.jpg",
  "admin-05-payments.jpg",
  "admin-06-customers.jpg",
  "admin-07-staff.jpg",
  "admin-08-maintenance-incidents.jpg",
  "admin-09-reports.jpg",
  "admin-10-staff-dashboard.jpg",
  "admin-11-assigned-stations.jpg",
].map(src);

/**
 * Kiosk screenshots, in kiosk state order:
 * idle, reserved, error, offline, charging, payment complete.
 */
const KIOSK_SCREENSHOTS = [
  "kiosk-01-idle.jpg",
  "kiosk-02-reserved.jpg",
  "kiosk-03-error.jpg",
  "kiosk-04-offline.jpg",
  "kiosk-05-charging.jpg",
  "kiosk-06-payment-complete.jpg",
].map(src);

/** All screenshots of the EV Charging Orchestration Platform. */
export const EV_CHARGING_SCREENSHOTS = [
  ...APP_SCREENSHOTS,
  ...ADMIN_SCREENSHOTS,
  ...KIOSK_SCREENSHOTS,
];

/** Cover image shown on the project card outside the modal. */
export const EV_CHARGING_COVER = ADMIN_SCREENSHOTS[0];

/** Grouped galleries used by the project modal. */
export const EV_CHARGING_GALLERIES: ProjectScreenshotGallery[] = [
  { id: "admin", cover: ADMIN_SCREENSHOTS[0], images: ADMIN_SCREENSHOTS },
  { id: "kiosk", cover: KIOSK_SCREENSHOTS[0], images: KIOSK_SCREENSHOTS },
  { id: "app", cover: APP_SCREENSHOTS[0], images: APP_SCREENSHOTS },
];
