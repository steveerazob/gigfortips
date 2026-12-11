import { LocalDeviceAuth } from "@/data/device/LocalDeviceAuth";
import { SecureAppLockPreference } from "@/data/local/appLockPreference";
import { EncryptedGigDraftStore } from "@/data/local/gigDraftStore";
import { GigOutboxImpl } from "@/data/local/gigOutbox";
import { AuthRepositoryImpl } from "@/data/repositories/AuthRepositoryImpl";
import { GigRepositoryImpl } from "@/data/repositories/GigRepositoryImpl";
import { ProfileRepositoryImpl } from "@/data/repositories/ProfileRepositoryImpl";
import {
    makeLogin,
    makeLogout,
    makeRegister,
    makeRequestPasswordReset,
    makeResendCode,
    makeResetPassword,
    makeRestoreSession,
    makeVerifyEmail,
    makeWatchSessionExpiry,
} from "@/domain/usecases/auth";
import {
    makeConfirmSensitiveAction,
    makeSetAppLock,
} from "@/domain/usecases/device";
import {
    makeAcceptGig,
    makeCancelGig,
    makeCompleteGig,
    makeCreateGig,
    makeGetGig,
    makeGetGigSummary,
    makeGetTipGuide,
    makeListCategories,
    makeListFeed,
    makeListMyGigs,
    makeRateGig,
    makeReleaseGig,
} from "@/domain/usecases/gigs";
import {
    makeDiscardPendingGig,
    makeListPendingGigs,
    makeQueueGig,
    makeSyncGigOutbox,
} from "@/domain/usecases/outbox";
import {
    makeGetMyProfile,
    makeGetProfile,
    makeUpdateMyProfile,
} from "@/domain/usecases/profile";

const authRepository = new AuthRepositoryImpl();
const gigRepository = new GigRepositoryImpl();
const profileRepository = new ProfileRepositoryImpl();
const gigOutbox = new GigOutboxImpl();
const deviceAuth = new LocalDeviceAuth();
const appLockPreference = new SecureAppLockPreference();
const gigDraftStore = new EncryptedGigDraftStore();

export const container = {
  auth: {
    login: makeLogin(authRepository),
    register: makeRegister(authRepository),
    verifyEmail: makeVerifyEmail(authRepository),
    resendCode: makeResendCode(authRepository),
    requestPasswordReset: makeRequestPasswordReset(authRepository),
    resetPassword: makeResetPassword(authRepository),
    restoreSession: makeRestoreSession(authRepository),
    logout: makeLogout(authRepository),
    watchSessionExpiry: makeWatchSessionExpiry(authRepository),
  },
  gigs: {
    listFeed: makeListFeed(gigRepository),
    listMyGigs: makeListMyGigs(gigRepository),
    getSummary: makeGetGigSummary(gigRepository),
    getGig: makeGetGig(gigRepository),
    listCategories: makeListCategories(gigRepository),
    getTipGuide: makeGetTipGuide(gigRepository),
    createGig: makeCreateGig(gigRepository),
    acceptGig: makeAcceptGig(gigRepository),
    cancelGig: makeCancelGig(gigRepository),
    releaseGig: makeReleaseGig(gigRepository),
    completeGig: makeCompleteGig(gigRepository),
    rateGig: makeRateGig(gigRepository),
  },
  profiles: {
    get: makeGetProfile(profileRepository),
    getMine: makeGetMyProfile(profileRepository),
    updateMine: makeUpdateMyProfile(profileRepository),
  },
  outbox: {
    queueGig: makeQueueGig(gigOutbox),
    sync: makeSyncGigOutbox(gigOutbox, gigRepository),
    listPending: makeListPendingGigs(gigOutbox),
    discard: makeDiscardPendingGig(gigOutbox),
    clear: () => gigOutbox.clear(),
  },
  drafts: {
    load: (userId: string) => gigDraftStore.load(userId),
    save: gigDraftStore.save.bind(gigDraftStore),
    clear: () => gigDraftStore.clear(),
  },
  device: {
    confirmSensitiveAction: makeConfirmSensitiveAction(deviceAuth),
    lockLevel: () => deviceAuth.level(),
    isAppLockEnabled: (userId: string) => appLockPreference.isEnabled(userId),
    setAppLock: makeSetAppLock(appLockPreference, deviceAuth),
    clearAppLock: () => appLockPreference.clear(),
  },
};
