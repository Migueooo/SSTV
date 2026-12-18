import * as CookieConsent from "vanilla-cookieconsent";

const GOOGLE_TAG_MANAGER_ID = "GTM-WRRKFWJC";
const MICROSOFT_CLARITY_ID = "zinx0glfhe";

export function getGoogleConsentState(analyticsAllowed) {
  if (typeof analyticsAllowed !== "boolean") {
    throw new TypeError("analyticsAllowed must be a boolean.");
  }

  return {
    analytics_storage: analyticsAllowed ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };
}

export function getClarityConsentState(analyticsAllowed) {
  if (typeof analyticsAllowed !== "boolean") {
    throw new TypeError("analyticsAllowed must be a boolean.");
  }

  return {
    ad_Storage: "denied",
    analytics_Storage: analyticsAllowed ? "granted" : "denied",
  };
}

export function getAnalyticsCategory() {
  return {
    enabled: false,
    autoClear: {
      cookies: [
        { name: /^_ga/ },
        { name: /^_gid$/ },
        { name: /^_gat/ },
        { name: "_gcl_au" },
        { name: /^_dc_gtm_/ },
        { name: /^_gac_/ },
        { name: "_clck" },
        { name: "_clsk" },
        { name: "_cltk" },
        { name: "CLID" },
        { name: "ANONCHK" },
        { name: "MR" },
        { name: "MUID" },
        { name: "SM" },
      ],
      reloadPage: true,
    },
    services: {
      google_tag_manager: {
        label: "Google Tag Manager",
      },
      microsoft_clarity: {
        label: "Microsoft Clarity",
      },
    },
  };
}

function loadGoogleTagManager() {
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag() {
      window.dataLayer.push(arguments);
    };

  // Keep analytics denied until this consent callback explicitly grants it.
  if (!window.__sstvGoogleConsentDefaultsSet) {
    window.gtag("consent", "default", getGoogleConsentState(false));
    window.__sstvGoogleConsentDefaultsSet = true;
  }
  window.gtag("consent", "update", getGoogleConsentState(true));

  if (document.getElementById("google-tag-manager")) return;

  // This is the initialization event from Google's standard GTM snippet.
  // Without it, the downloaded container does not receive its normal gtm.js event.
  window.dataLayer.push({
    "gtm.start": Date.now(),
    event: "gtm.js",
  });

  const googleTagManager = document.createElement("script");
  googleTagManager.id = "google-tag-manager";
  googleTagManager.async = true;
  googleTagManager.src = `https://www.googletagmanager.com/gtm.js?id=${GOOGLE_TAG_MANAGER_ID}`;
  document.head.append(googleTagManager);
}

function loadMicrosoftClarity() {
  const existingScript = document.getElementById("microsoft-clarity");
  if (existingScript) {
    if (typeof window.clarity === "function") {
      window.clarity("consentv2", getClarityConsentState(true));
    }
    return;
  }

  const clarity = document.createElement("script");
  clarity.id = "microsoft-clarity";
  clarity.textContent = `(function(c,l,a,r,i,t,y){
      c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", "${MICROSOFT_CLARITY_ID}");
  window.clarity("consentv2", {
    ad_Storage: "denied",
    analytics_Storage: "granted"
  });`;
  document.head.append(clarity);
}

export function syncAnalyticsWithConsent() {
  const analyticsAllowed = CookieConsent.acceptedCategory("analytics");

  if (!analyticsAllowed) {
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", getGoogleConsentState(false));
    }
    if (typeof window.clarity === "function") {
      window.clarity("consentv2", getClarityConsentState(false));
    }
    return;
  }

  loadGoogleTagManager();
  loadMicrosoftClarity();
}
