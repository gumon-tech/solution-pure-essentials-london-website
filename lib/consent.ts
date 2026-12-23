// Consent Mode v2 storage and signalling helpers for the cookie banner.
//
// This module stores only the visitor's choice in localStorage (strictly
// necessary to remember the answer, so it needs no consent of its own). The
// one other thing the site stores is the ad click reference, only after
// Accept (lib/clickstore.ts); this module deletes it when there is no Accept.
// No Google tag is loaded by this module or by anything it calls: it only pushes entries onto window.dataLayer via window.gtag, the
// same stub function the inline default script in ConsentScript.tsx defines.
// The Google Ads tag itself is loaded by components/AdsTag.tsx, and only after
// CONSENT_GRANTED_EVENT fires or a stored "granted" choice is found.

import { forgetClick } from "@/lib/clickstore";

export const CONSENT_STORAGE_KEY = "pel-consent";

/**
 * Version of the words the choice was given to (scripts/lib/consent-version.mjs). A choice given to other words does not
 * count, so the banner asks again.
 */
const CONSENT_VERSION = process.env.NEXT_PUBLIC_CONSENT_VERSION ?? "";

// Fired on window by the footer "Cookie Settings" button so the banner can
// reopen itself.
export const CONSENT_RESET_EVENT = "pel-consent-reset";

// Fired on window when the visitor presses Accept, so AdsTag can load the tag
// in the same page view without a reload.
export const CONSENT_GRANTED_EVENT = "pel-consent-granted";

// Fired on window after every choice made in this page; lib/clickref.ts follows it.
const CONSENT_CHANGE_EVENT = "ads-consent:change";

export type ConsentChoice = "granted" | "denied";

export type ConsentRecord = {
  v: 1;
  choice: ConsentChoice;
  at: string;
  /** CONSENT_VERSION when the choice was made; missing on choices made before 24 December 2026. */
  cv?: string;
};

function isConsentRecord(value: unknown): value is ConsentRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    record.v === 1 &&
    (record.choice === "granted" || record.choice === "denied") &&
    typeof record.at === "string"
  );
}

/** The stored record, whatever words it was given to. */
function readRecord(): ConsentRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isConsentRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Reads the choice given to the current words, or null if there is none (or it is unreadable). */
export function readConsent(): ConsentRecord | null {
  const record = readRecord();
  return record && record.cv === CONSENT_VERSION ? record : null;
}

export function readChoice(): ConsentChoice | null {
  return readConsent()?.choice ?? null;
}

/** When the current choice was made (epoch ms), or null if there is none. */
export function readChoiceTime(): number | null {
  const at = Date.parse(readConsent()?.at ?? "");
  return Number.isFinite(at) ? at : null;
}

/**
 * A choice given to other words (an older visit, or another tab running another build). It never counts as this version's
 * choice; it only says that what an Accept left is not ours to delete before the visitor has answered again.
 */
export function otherVersionChoice(): ConsentChoice | null {
  const record = readRecord();
  return record && record.cv !== CONSENT_VERSION ? record.choice : null;
}

/** On load: a kept ad click reference must not outlive the Accept it was kept under. */
export function dropClickWithoutAccept(): void {
  if (readChoice() !== "granted" && otherVersionChoice() !== "granted") forgetClick();
}

/** Stores the visitor's choice. Reject also deletes the kept ad click reference. */
export function writeConsent(choice: ConsentChoice): ConsentRecord {
  const record: ConsentRecord = { v: 1, choice, at: new Date().toISOString(), cv: CONSENT_VERSION };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // localStorage unavailable (private mode, blocked storage): the choice
    // cannot persist, but the banner still hides for the rest of this page
    // view since the caller updates its own state regardless. A Reject that
    // cannot be saved must not leave an earlier Accept standing.
    try {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    } catch {
      // storage blocked: nothing stored
    }
  }
  if (choice === "denied") forgetClick();
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  return record;
}

/**
 * Tells the mounted banner to reopen. The choice made earlier stands until the visitor makes another one, so that a
 * change from Accept to Reject is seen as one and switches the tag off in the same page.
 */
export function reopenConsent(): void {
  window.dispatchEvent(new Event(CONSENT_RESET_EVENT));
}

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFn;
  }
}

/**
 * Pushes a consent update onto dataLayer via window.gtag, the stub defined
 * by the inline default script. Only called on Accept: Reject leaves the
 * "denied" defaults already set by that script in place and calls nothing
 * else, per spec.
 */
export function pushConsentGrantedUpdate(): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("consent", "update", {
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
    analytics_storage: "granted",
  });
  window.dispatchEvent(new Event(CONSENT_GRANTED_EVENT));
}

/**
 * Pushes a consent update back to "denied". Only needed when a visitor who
 * accepted earlier reopens Cookie Settings and presses Reject: the tag may
 * already be loaded in this page view, and this tells it to stop using
 * advertising storage straight away.
 */
export function pushConsentDeniedUpdate(): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("consent", "update", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });
}
