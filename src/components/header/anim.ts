import { Variants } from "framer-motion";

const transition = { duration: 1, ease: [0.76, 0, 0.24, 1] as any };

export const opacity: Variants = {
  initial: {
    opacity: 0
  },
  open: {
    opacity: 1,
    transition: { duration: 0.35 }
  },
  closed: {
    opacity: 0,
    transition: { duration: 0.35 }
  }
};

export const height: Variants = {
  initial: {
    height: 0
  },
  enter: {
    height: 'auto',
    transition
  },
  exit: {
    height: 0,
    transition
  }
};

export const background: Variants = {
  initial: {
    height: 0
  },
  open: {
    height: '100dvh',
    transition
  },
  closed: {
    height: 0,
    transition
  }
};

// Keep nav text crisp: opacity only, no CSS blur filter.
// (A blur filter on the nav <p> made scramble text look smudged.)
export const blur: Variants = {
  initial: {
    opacity: 1
  },
  open: {
    opacity: 0.45,
    transition: { duration: 0.3 }
  },
  closed: {
    opacity: 1,
    transition: { duration: 0.3 }
  }
};

export const translate = {
  initial: {
    y: '100%',
    opacity: 0
  },
  enter: (i: any[]) => ({
    y: 0,
    opacity: 1,
    transition: { duration: 1, ease: [0.76, 0, 0.24, 1] as any, delay: i[0] }
  }),
  exit: (i: any[]) => ({
    y: '100%',
    opacity: 0,
    transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] as any, delay: i[1] }
  })
};
