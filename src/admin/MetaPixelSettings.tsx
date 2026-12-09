// ============================================================================
// Settings → Meta Pixel: connects the storefront to Meta (Facebook/Instagram)
// so ads can measure PageView, ViewContent, AddToCart, InitiateCheckout and
// Purchase. Saved to the public `integrations` storefront block.
// ============================================================================
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save, Activity, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, Btn, FormField, Input, Toggle } from "./shared/components";
import { useStorefrontCms } from "@/lib/storefront-cms";

export function MetaPixelSettings() {
  const { integrations, updateIntegrations } = useStorefrontCms();
  const [pixelId, setPixelId] = useState(integrations?.metaPixelId || "");
  const [enabled, setEnabled] = useState(Boolean(integrations?.metaPixelEnabled));
  const [saving, setSaving] = useState(false);

  // Sync once the stored value arrives from the API
  useEffect(() => {
    setPixelId(integrations?.metaPixelId || "");
    setEnabled(Boolean(integrations?.metaPixelEnabled));
  }, [integrations?.metaPixelId, integrations?.metaPixelEnabled]);

  const cleanId = pixelId.replace(/\D/g, "");
  const idLooksValid = cleanId.length >= 10 && cleanId.length <= 20;
  const isLive = Boolean(integrations?.metaPixelEnabled && integrations?.metaPixelId);

  const handleSave = async () => {
    if (enabled && !idLooksValid) {
      toast.error("Enter a valid Meta Pixel ID (a 15–16 digit number from Events Manager).");
      return;
    }
    setSaving(true);
    try {
      await updateIntegrations({ metaPixelId: cleanId, metaPixelEnabled: enabled && !!cleanId });
      toast.success(enabled ? "Meta Pixel connected. Tracking is live on the storefront." : "Meta Pixel settings saved (tracking off).");
    } catch (e: any) {
      toast.error(e?.message || "Could not save Meta Pixel settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5 animate-in fade-in duration-150">
      <Card className="p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Activity size={16} className="text-blue-600" />
              <span>Meta Pixel (Facebook & Instagram Ads)</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Connect the website to Meta so your ads can track visits, add-to-carts, checkouts and purchases.
            </p>
          </div>
          <span
            className={`shrink-0 inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
              isLive ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"
            }`}
          >
            {isLive ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
            {isLive ? "Connected" : "Not connected"}
          </span>
        </div>

        <FormField
          label="Meta Pixel ID"
          hint="Meta Events Manager → Data sources → select your Pixel → copy the numeric ID."
          {...(pixelId && !idLooksValid ? { error: "Pixel IDs are numbers only, usually 15–16 digits." } : {})}
        >
          <Input
            inputMode="numeric"
            placeholder="e.g. 123456789012345"
            value={pixelId}
            onChange={(e) => setPixelId(e.target.value)}
          />
        </FormField>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div>
            <div className="text-xs font-semibold text-slate-800">Enable tracking on the storefront</div>
            <div className="text-[11px] text-slate-400">
              Sends PageView, ViewContent, AddToCart, InitiateCheckout and Purchase (INR). Admin pages are never tracked.
            </div>
          </div>
          <Toggle checked={enabled} onChange={setEnabled} />
        </div>

        <div className="flex justify-end pt-2">
          <Btn onClick={handleSave} disabled={saving} icon={<Save size={14} />}>
            {saving ? "Saving..." : "Save Meta Pixel"}
          </Btn>
        </div>
      </Card>

      <Card className="p-5 text-[11px] text-slate-500 space-y-1.5">
        <div className="font-semibold text-slate-700 text-xs">How to verify</div>
        <p>1. Save your Pixel ID with tracking enabled.</p>
        <p>2. Open the storefront in a new tab and browse a product, add it to cart, start checkout.</p>
        <p>3. In Meta Events Manager → your Pixel → Test events, the events appear within a minute (or use the Meta Pixel Helper Chrome extension).</p>
      </Card>
    </div>
  );
}
