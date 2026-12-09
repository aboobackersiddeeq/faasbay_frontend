import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useStorefrontCms } from "@/lib/storefront-cms";
import { initMetaPixel, trackPageView } from "@/lib/meta-pixel";

const ADMIN_PREFIX = "/faasbay.llp.administration";

/**
 * Loads the Meta Pixel configured in Admin → Settings → Meta Pixel and sends a
 * PageView on every storefront route change. Renders nothing.
 */
export function MetaPixel() {
  const { integrations } = useStorefrontCms();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [ready, setReady] = useState(false);

  const isAdmin = pathname.startsWith(ADMIN_PREFIX);
  const pixelId = integrations?.metaPixelEnabled ? integrations.metaPixelId : "";

  useEffect(() => {
    if (isAdmin || !pixelId) return;
    setReady(initMetaPixel(pixelId));
  }, [pixelId, isAdmin]);

  useEffect(() => {
    if (!ready || isAdmin) return;
    trackPageView();
  }, [ready, pathname, isAdmin]);

  return null;
}
