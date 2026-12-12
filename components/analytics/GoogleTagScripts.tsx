import Script from "next/script";

const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/;

/**
 * Validates a Google Tag Manager container ID from environment config
 * so unset, blank, or malformed values never emit tracking scripts.
 */
export function getValidatedGtmId(
  rawId: string | undefined = process.env.NEXT_PUBLIC_GTM_ID,
): string | null {
  const trimmed = rawId?.trim();
  if (!trimmed || !GTM_ID_PATTERN.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export interface GoogleTagScriptsProps {
  gtmId?: string | null;
  enabled?: boolean;
}

/**
 * Loads Google Tag initialization (`dataLayer` + `gtag`) and the GTM
 * container script after hydration using Next.js `afterInteractive` strategy.
 */
export function GoogleTagScripts({
  gtmId = getValidatedGtmId(),
  enabled = process.env.NODE_ENV === "production",
}: GoogleTagScriptsProps) {
  if (!enabled || !gtmId || !GTM_ID_PATTERN.test(gtmId)) {
    return null;
  }

  return (
    <>
      <Script id="google-tag-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
      </Script>
      <Script
        id="google-tag-manager"
        src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`}
        strategy="afterInteractive"
      />
    </>
  );
}
