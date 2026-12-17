import React, { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { toast } from "sonner";

/** Official WhatsApp glyph (lucide has no brand icons). */
const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.47 9.47 0 0 1-4.83-1.32l-.35-.21-3.59.94.96-3.5-.23-.36a9.45 9.45 0 0 1-1.45-5.05c0-5.23 4.26-9.49 9.5-9.49 2.54 0 4.92.99 6.71 2.78a9.43 9.43 0 0 1 2.78 6.72c0 5.23-4.26 9.49-9.49 9.49zm8.08-17.57A11.35 11.35 0 0 0 12.05.6C5.76.6.64 5.72.64 12.01c0 2.01.52 3.97 1.52 5.7L.54 23.6l6.04-1.58a11.4 11.4 0 0 0 5.46 1.39h.01c6.29 0 11.41-5.12 11.41-11.41 0-3.05-1.19-5.91-3.34-8.07z" />
  </svg>
);

interface ProductShareButtonsProps {
  productId: string | number;
  title: string;
  price?: string | number;
  /** Visual style of each round button, to match the Save (heart) button next to it. */
  buttonClassName: string;
  iconClassName?: string;
  className?: string;
}

/** Copy Link + WhatsApp Share buttons, placed alongside the product's Save button. */
export function ProductShareButtons({
  productId,
  title,
  price,
  buttonClassName,
  iconClassName = "h-4 w-4",
  className = "",
}: ProductShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const productUrl = () =>
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}/product/${encodeURIComponent(String(productId))}`;

  const priceText = (() => {
    if (price === undefined || price === null || price === "") return "";
    const s = String(price).trim();
    return /₹/.test(s) ? s : `₹${s}`;
  })();

  const copyLink = async () => {
    const url = productUrl();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
      } else {
        // Fallback for older browsers / non-HTTPS
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      toast.success("Product link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy the link. Please copy it from the address bar.");
    }
  };

  const shareOnWhatsApp = () => {
    const text = `${title}${priceText ? ` - ${priceText}` : ""}\n${productUrl()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className={className}>
      <button
        type="button"
        onClick={copyLink}
        aria-label="Copy product link"
        title={copied ? "Link copied" : "Copy link"}
        className={buttonClassName}
      >
        {copied ? <Check className={`${iconClassName} text-emerald-600`} /> : <Link2 className={iconClassName} />}
      </button>
      <button
        type="button"
        onClick={shareOnWhatsApp}
        aria-label="Share on WhatsApp"
        title="Share on WhatsApp"
        className={`${buttonClassName} hover:!text-[#25D366]`}
      >
        <WhatsAppIcon className={iconClassName} />
      </button>
    </div>
  );
}
