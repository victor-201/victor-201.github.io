const EV_CHARGING_SCREENSHOTS_DIR = "/assets/projects-screenshots/ev-charging-orchestration-platform";

export type ProjectScreenshotGallery = {
  id: string;
  cover: string;
  images: string[];
};

const src = (file: string) => `${EV_CHARGING_SCREENSHOTS_DIR}/${file}`;

/** Mobile app screenshots: map, booking flow, charging session, notifications. */
const APP_SCREENSHOTS = [
  "Picture1.jpg",
  "Picture2.jpg",
  "Picture3.jpg",
  "Picture4.jpg",
  "Picture4b.jpg",
  "Picture5.jpg",
  "Picture6.jpg",
  "Picture7.png",
].map(src);

/** Web admin screenshots: dashboard, stations, sessions, users. */
const ADMIN_SCREENSHOTS = [
  "Picture8.png",
  "Picture9.png",
  "Picture10.png",
  "Picture11.png",
  "Picture12.png",
  "Picture13.png",
  "Picture14.png",
  "Picture15.png",
  "Picture16.png",
  "Picture17.png",
  "Picture18.png",
].map(src);

/** Kiosk screenshots: welcome, charging, payment. */
const KIOSK_SCREENSHOTS = [
  "Picture19.png",
  "Picture20.png",
  "Picture21.png",
  "Picture22.png",
  "Picture23.png",
  "Picture24.png",
].map(src);

/** All screenshots of the EV Charging Orchestration Platform. */
export const EV_CHARGING_SCREENSHOTS = [
  ...APP_SCREENSHOTS,
  ...ADMIN_SCREENSHOTS,
  ...KIOSK_SCREENSHOTS,
];

/** Grouped galleries used by the project modal. */
export const EV_CHARGING_GALLERIES: ProjectScreenshotGallery[] = [
  { id: "admin", cover: ADMIN_SCREENSHOTS[0], images: ADMIN_SCREENSHOTS },
  { id: "kiosk", cover: KIOSK_SCREENSHOTS[0], images: KIOSK_SCREENSHOTS },
  { id: "app", cover: APP_SCREENSHOTS[0], images: APP_SCREENSHOTS },
];
