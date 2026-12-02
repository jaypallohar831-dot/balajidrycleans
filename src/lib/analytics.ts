"use client";

/**
 * Lightweight GA4 & GTM conversion tracking helper.
 * Fires only when NEXT_PUBLIC_GA_ID / gtag or GTM dataLayer is initialized.
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") return;

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params);
    }
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...params });
    }
  } catch {
    // Non-blocking telemetry
  }
}

export function trackWhatsAppClick(source: string, serviceTitle?: string): void {
  trackEvent("contact_whatsapp", {
    event_category: "lead_generation",
    source,
    ...(serviceTitle ? { service: serviceTitle } : {}),
  });
}

export function trackPhoneClick(source: string): void {
  trackEvent("contact_phone", {
    event_category: "lead_generation",
    source,
  });
}

export function trackLeadGenerated(
  leadType: "pickup_booking" | "inquiry_form",
  serviceId?: string
): void {
  trackEvent("generate_lead", {
    event_category: "conversion",
    lead_type: leadType,
    ...(serviceId ? { service: serviceId } : {}),
  });
}
