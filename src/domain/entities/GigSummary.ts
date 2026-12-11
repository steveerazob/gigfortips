export type GigSummary = {
  posted: {
    open: number;
    accepted: number;
    completed: number;
    cancelled: number;
  };
  working: {
    accepted: number;
    completed: number;
  };
  earnedCents: number;
  paidCents: number;
};
