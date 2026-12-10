const EV_CHARGING_SCREENSHOTS_DIR = "/assets/projects-screenshots/ev-charging-orchestration-platform";

export type ProjectScreenshotGallery = {
  id: string;
  cover: string;
  images: string[];
};

const src = (file: string) => `${EV_CHARGING_SCREENSHOTS_DIR}/${file}`;

/**
 * Mobile app screenshots, in user-flow order:
 * directions, station map, profile, booking, deposit payment, wallet,
 * charging session, notifications.
 */
const APP_SCREENSHOTS = [
  "app-01-directions.jpg",
  "app-02-station-map.jpg",
  "app-03-profile.jpg",
  "app-04-booking.jpg",
  "app-05-booking-payment.jpg",
  "app-06-wallet.jpg",
  "app-07-charging-session.jpg",
  "app-08-notifications.png",
].map(src);

/**
 * Web admin screenshots, in navigation order:
 * sign-in, dashboard, stations, sessions, bookings, payments, customers,
 * staff, incidents, revenue report, station dashboard, station detail.
 */
const ADMIN_SCREENSHOTS = [
  "admin-00-auth.png",
  "admin-01-dashboard.png",
  "admin-02-stations.png",
  "admin-03-sessions.png",
  "admin-04-bookings.png",
  "admin-05-payments.png",
  "admin-06-customers.png",
  "admin-07-staff.png",
  "admin-08-incidents.png",
  "admin-09-revenue-report.png",
  "admin-10-station-dashboard.png",
  "admin-11-station-detail.png",
].map(src);

/**
 * Kiosk screenshots, in kiosk flow order:
 * welcome, scan QR, maintenance, offline, charging, payment complete.
 */
const KIOSK_SCREENSHOTS = [
  "kiosk-01-welcome.png",
  "kiosk-02-scan-qr.png",
  "kiosk-03-maintenance.png",
  "kiosk-04-offline.png",
  "kiosk-05-charging.png",
  "kiosk-06-payment-complete.png",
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
