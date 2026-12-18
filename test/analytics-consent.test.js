import test from "node:test";
import assert from "node:assert/strict";
import {
  getAnalyticsCategory,
  getClarityConsentState,
  getGoogleConsentState,
} from "../src/analyticsConsent.js";

test("analytics stays disabled until the visitor explicitly opts in", () => {
  const category = getAnalyticsCategory();

  assert.equal(category.enabled, false);
  assert.equal(category.autoClear.reloadPage, true);
  assert.deepEqual(Object.keys(category.services), [
    "google_tag_manager",
    "microsoft_clarity",
  ]);
});

test("Google consent state denies analytics and advertising before consent", () => {
  assert.deepEqual(getGoogleConsentState(false), {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
});

test("Google consent state grants analytics only after consent", () => {
  assert.deepEqual(getGoogleConsentState(true), {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
});

test("Clarity consent state denies analytics before consent", () => {
  assert.deepEqual(getClarityConsentState(false), {
    ad_Storage: "denied",
    analytics_Storage: "denied",
  });
});

test("Clarity consent state grants analytics only after consent", () => {
  assert.deepEqual(getClarityConsentState(true), {
    ad_Storage: "denied",
    analytics_Storage: "granted",
  });
});

test("consent state helpers reject non-boolean input", () => {
  assert.throws(
    () => getGoogleConsentState("true"),
    /analyticsAllowed must be a boolean/
  );
  assert.throws(
    () => getClarityConsentState("true"),
    /analyticsAllowed must be a boolean/
  );
});
