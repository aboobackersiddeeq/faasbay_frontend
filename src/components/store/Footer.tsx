import React from "react";
import faasbayLogo from "@/assets/faasbay-logo.png";
import { ShieldCheck, Lock, Mail, Phone, MapPin, Instagram, Facebook, Twitter } from "lucide-react";
import { useStorefrontCms } from "@/lib/storefront-cms";

// Old footer data pointed "Track Your Order" at the admin panel (404 for customers).
const fixLinkUrl = (url: string) => (/^\/admin\/orders\/?$/i.test(url.trim()) ? "/track-order" : url);

const SOCIAL_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  instagram: Instagram,
  facebook: Facebook,
  twitter: Twitter,
};

export function Footer() {
  const { footerData } = useStorefrontCms();
  const email = (footerData?.contactEmail || "").trim();
  const phone = (footerData?.contactPhone || "").trim();
  const address = (footerData?.address || "").trim();
  const socials = Object.entries(footerData?.socialLinks || {}).filter(([, url]) => typeof url === "string" && url.trim());

  return (
    <footer className="mt-8 sm:mt-12 border-t border-border bg-surface text-foreground pb-20 sm:pb-10">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 pt-8 sm:pt-10">
        {/* Brand Statement + DESKTOP Navigation Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8 pb-4 md:py-8">
          <div className="md:col-span-2 space-y-3 min-w-0">
            <a href="/" className="inline-block">
              <img src={faasbayLogo} alt="FaasBay" className="h-8 w-auto object-contain" />
            </a>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-sm">
              {footerData?.description ||
                "Direct-to-consumer precision gadgets, studio acoustics, and smart lifestyle tech. Designed with care, warehoused directly, and 100% genuine."}
            </p>

            {/* Contact details (Admin → Storefront → Footer Settings) */}
            {(email || phone || address) && (
              <div className="space-y-1.5 text-xs sm:text-sm">
                <div className="font-display text-xs font-bold uppercase tracking-wider text-foreground">Contact Us</div>
                {email && (
                  <a href={`mailto:${email}`} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors font-medium">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{email}</span>
                  </a>
                )}
                {phone && (
                  <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors font-medium">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span>{phone}</span>
                  </a>
                )}
                {address && (
                  <p className="flex items-start gap-2 text-muted-foreground font-medium max-w-sm">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span className="whitespace-pre-line">{address}</span>
                  </p>
                )}
              </div>
            )}

            {socials.length > 0 && (
              <div className="flex items-center gap-2 pt-1">
                {socials.map(([name, url]) => {
                  const Icon = SOCIAL_ICONS[name.toLowerCase()];
                  return (
                    <a
                      key={name}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={name}
                      className="grid h-8 min-w-8 px-2 place-items-center rounded-full border border-border text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors text-[11px] font-semibold capitalize"
                    >
                      {Icon ? <Icon className="h-3.5 w-3.5" /> : name}
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {(footerData?.columns || []).map((col) => (
            <div key={col.id || col.title} className="hidden md:block min-w-0">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-foreground">
                {col.title}
              </h4>
              <ul className="mt-3 space-y-2">
                {col.links.map((l, li) => {
                  const label = typeof l === "string" ? l : l.label;
                  const url = typeof l === "string" ? "#" : fixLinkUrl(l.url || "#");
                  return (
                    <li key={li}>
                      <a
                        href={url}
                        className="text-xs text-muted-foreground transition-colors hover:text-foreground font-medium"
                      >
                        {label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="rounded-2xl bg-secondary/50 p-4 sm:p-5 border border-border">
              <h4 className="font-display font-bold text-sm text-foreground">
                Join the FaasBay Dispatch
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5 mb-3">
                Be the first to access limited batch drops, studio stories, and seasonal releases.
              </p>
              <form onSubmit={(e) => e.preventDefault()} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="flex-1 rounded-xl border border-input bg-surface px-3.5 py-2.5 sm:py-2 text-xs text-foreground outline-none focus:border-neutral-900 placeholder:text-muted-foreground font-medium"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 sm:py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold transition-all shrink-0 cursor-pointer active:scale-95"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div> */}
        </div>

        {/* MOBILE Compact Navigation Accordions */}
        <div className="block md:hidden py-4 divide-y divide-border">
          {(footerData?.columns || []).map((col, idx) => (
            <details key={col.id || col.title || idx} className="group py-2.5">
              <summary className="flex items-center justify-between text-xs font-bold text-foreground cursor-pointer list-none select-none">
                <span>{col.title}</span>
                <span className="text-muted-foreground transition-transform duration-200 group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <ul className="pt-2.5 pb-1 space-y-2 pl-1 animate-in fade-in duration-200">
                {col.links.map((l, li) => {
                  const label = typeof l === "string" ? l : l.label;
                  const url = typeof l === "string" ? "#" : fixLinkUrl(l.url || "#");
                  return (
                    <li key={li}>
                      <a
                        href={url}
                        className="text-[12px] text-muted-foreground transition-colors hover:text-foreground font-medium block py-0.5"
                      >
                        {label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </details>
          ))}
        </div>

        {/* Bottom Bar: Copyright, Trust Badges, Currency */}
        <div className="pt-6 sm:pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-[11px] sm:text-xs text-muted-foreground text-center sm:text-left">
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center sm:justify-start">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-neutral-600 dark:text-neutral-400" /> 100%
              Authentic Products
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Lock className="h-3.5 w-3.5 text-neutral-600 dark:text-neutral-400" /> 256-Bit SSL
              Checkout
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center sm:justify-end">
            <span>
              {footerData?.copyright || "© 2026 FaasBay Direct Store. All rights reserved."}
            </span>
            <span className="font-bold text-foreground">India (INR ₹)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
