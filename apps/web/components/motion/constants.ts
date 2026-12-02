export const MQ_EASE = [0.16, 1, 0.3, 1] as const;

export const MQ_DURATION_FAST = 0.15;
export const MQ_DURATION_DEFAULT = 0.18;

export const MQ_TRANSITION = {
  duration: MQ_DURATION_DEFAULT,
  ease: MQ_EASE,
} as const;
