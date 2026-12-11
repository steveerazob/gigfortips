import type { AvatarChoice } from "./Avatar";

export type GigStatus = "open" | "accepted" | "completed" | "cancelled";

export type GigAction = "accept" | "cancel" | "complete" | "release" | "rate";

export type ReleaseReason = "no_time" | "by_mistake" | "something_came_up";

export type CancelReason = "not_needed" | "solved_it" | "something_came_up";

export type GigRelease = {
  workerName: string;
  reason: ReleaseReason;
  releasedAt: string;
};

export type MyGigsRole = "posted" | "working";

export type GigContact = {
  role: "owner" | "worker";
  name: string;
  email: string;
};

export type Gig = {
  id: string;
  title: string;
  description: string;
  category: string;
  priceCents: number;
  status: GigStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  acceptedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelReason: CancelReason | null;
  ownerId: string | null;
  ownerName: string;
  ownerAvatar: AvatarChoice | null;
  isMine: boolean;
  workerId: string | null;
  workerName: string | null;
  workerAvatar: AvatarChoice | null;
  contact: GigContact | null;
  myRating: number | null;
  lastRelease: GigRelease | null;
  allowedActions: GigAction[];
};

export type GigPage = {
  gigs: Gig[];
  nextPageToken: string | null;
};

export type GigCategory = {
  id: string;
  label: string;
};

export type TipGuide = {
  category: string;
  sampleSize: number;
  lowCents: number;
  typicalCents: number;
  highCents: number;
};

export type NewGigInput = {
  title: string;
  description: string;
  category: string;
  priceCents: number;
};
