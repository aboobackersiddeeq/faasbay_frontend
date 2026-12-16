// ============================================================================
// RichDescription — renders the Markdown that the admin RichDescriptionEditor
// saves (headings, bold/italic/underline/strike, lists, checklists, quotes,
// tables, dividers, links) as formatted HTML. Used by both the admin "Store
// Preview" and the customer-facing product page so they always match.
// ============================================================================
import React from "react";

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const safeUrl = (url: string) => {
  const u = url.trim();
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(u)) return u;
  return `https://${u}`;
};

/** Converts inline Markdown to safe HTML. Raw HTML is escaped (only <u> is allowed). */
export const renderInlineMarkdown = (text: string): string => {
  let html = escapeHtml(text);
  html = html
    .replace(/&lt;u&gt;(.*?)&lt;\/u&gt;/g, '<u class="underline">$1</u>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>')
    .replace(/__(.+?)__/g, '<strong class="font-semibold text-foreground">$1</strong>')
    .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<em class="italic">$2</em>')
    .replace(/~~(.+?)~~/g, '<del class="line-through opacity-60">$1</del>')
    .replace(/`([^`]+)`/g, '<code class="bg-secondary px-1 py-0.5 rounded text-[0.9em] font-mono">$1</code>')
    .replace(/\[([^\]]*)\]\(([^)\s]+)\)/g, (_m, label: string, url: string) =>
      `<a href="${escapeHtml(safeUrl(url.replace(/&amp;/g, "&")))}" target="_blank" rel="noopener noreferrer" class="text-blue-600 dark:text-blue-400 hover:underline">${label}</a>`
    );
  return html;
};

/**
 * Repairs Markdown that older versions of the admin editor saved incorrectly:
 * selecting a whole line (triple-click) put the closing marker on the next line
 * ("**Title\n**") and heading buttons left empty "# " lines behind.
 */
export const normalizeMarkdown = (text: string): string => {
  const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n");
  const MARKERS = ["**", "~~", "__"];
  for (let i = 0; i < lines.length; i++) {
    for (const mk of MARKERS) {
      const line = lines[i] ?? "";
      const count = line.split(mk).length - 1;
      const next = lines[i + 1];
      if (count % 2 === 1 && next !== undefined && next.trimStart().startsWith(mk)) {
        lines[i] = line.replace(/\s+$/, "") + mk;
        lines[i + 1] = next.trimStart().slice(mk.length);
      }
    }
  }
  // Drop leftover empty markers / empty headings
  return lines.filter((l) => !/^\s*(#{1,6}|\*\*|~~|__)\s*$/.test(l)).join("\n");
};

/** Strips Markdown syntax, for plain-text snippets (summaries, meta tags). */
export const stripMarkdown = (text: string): string =>
  normalizeMarkdown(String(text || ""))
    .replace(/<\/?u>/g, "")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*(\[[ xX]\]|[•\-*]|\d+\.)\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/~~(.+?)~~/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");

const Inline: React.FC<{ text: string; className?: string; as?: "span" | "div" | "p" | "h2" | "h3" | "h4" }> = ({
  text,
  className,
  as = "span",
}) => React.createElement(as, { className, dangerouslySetInnerHTML: { __html: renderInlineMarkdown(text) } });

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

interface RichDescriptionProps {
  text: string;
  /** "compact" = smaller type (mobile accordions, admin preview). */
  size?: "base" | "compact";
  className?: string;
}

export const RichDescription: React.FC<RichDescriptionProps> = ({ text, size = "base", className = "" }) => {
  const compact = size === "compact";
  const body = compact ? "text-xs" : "text-sm";
  const lines = normalizeMarkdown(String(text || "")).split("\n");
  const out: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = (lines[i] ?? "").trim();
    const key = `l${i}`;

    if (!trimmed) {
      i++;
      continue;
    }

    // Table block
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length) {
        const t = (lines[i] ?? "").trim();
        if (!(t.startsWith("|") && t.endsWith("|"))) break;
        const cells = splitRow(t);
        if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells);
        i++;
      }
      const [head, ...rest] = rows;
      out.push(
        <div key={key} className="my-3 overflow-x-auto rounded-lg border border-border">
          <table className={`w-full text-left ${compact ? "text-xs" : "text-sm"} border-collapse`}>
            {head && (
              <thead>
                <tr className="bg-secondary/50 border-b border-border">
                  {head.map((h, hi) => (
                    <th key={hi} className="px-3 py-2 font-semibold text-foreground">
                      <Inline text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody className="divide-y divide-border">
              {rest.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci} className="px-3 py-2">
                      <Inline text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Headings
    const h = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      const level = h[1]!.length;
      const content = h[2] ?? "";
      if (level === 1) {
        out.push(
          <Inline key={key} as="h2" text={content} className={`${compact ? "text-lg" : "text-2xl"} font-bold text-foreground mt-5 mb-2 first:mt-0`} />
        );
      } else if (level === 2) {
        out.push(
          <Inline key={key} as="h3" text={content} className={`${compact ? "text-base" : "text-xl"} font-bold text-foreground mt-4 mb-2 first:mt-0`} />
        );
      } else {
        out.push(
          <Inline key={key} as="h4" text={content} className={`${compact ? "text-sm" : "text-base"} font-bold text-foreground mt-3 mb-1.5 first:mt-0`} />
        );
      }
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      out.push(<hr key={key} className="my-4 border-border" />);
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      out.push(
        <Inline
          key={key}
          as="div"
          text={trimmed.replace(/^>\s?/, "")}
          className={`my-2 p-3 bg-amber-50/70 dark:bg-amber-500/10 border-l-4 border-amber-400 rounded-r-lg ${body} italic`}
        />
      );
      i++;
      continue;
    }

    // Checklist
    const task = trimmed.match(/^\[([ xX])\]\s+(.*)$/);
    if (task) {
      const checked = task[1] !== " ";
      out.push(
        <div key={key} className={`flex items-start gap-2 py-0.5 ${body}`}>
          <span
            className={`mt-0.5 w-3.5 h-3.5 shrink-0 rounded flex items-center justify-center text-[10px] ${
              checked ? "bg-[#B0CB1F] text-slate-900 font-bold" : "border border-border"
            }`}
          >
            {checked ? "✓" : ""}
          </span>
          <Inline text={task[2] ?? ""} />
        </div>
      );
      i++;
      continue;
    }

    // Bullet list (group consecutive items)
    if (/^[•\-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[•\-*]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^[•\-*]\s+/, ""));
        i++;
      }
      out.push(
        <ul key={key} className={`my-2 space-y-1 ${body}`}>
          {items.map((it, ii) => (
            <li key={ii} className="flex items-start gap-2">
              <span className="text-[#849a15] font-bold leading-snug">•</span>
              <Inline text={it} />
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: { n: string; t: string }[] = [];
      while (i < lines.length && /^\d+\.\s+/.test((lines[i] ?? "").trim())) {
        const m = (lines[i] ?? "").trim().match(/^(\d+)\.\s+(.*)$/);
        items.push({ n: m?.[1] ?? "1", t: m?.[2] ?? "" });
        i++;
      }
      out.push(
        <ol key={key} className={`my-2 space-y-1 ${body}`}>
          {items.map((it, ii) => (
            <li key={ii} className="flex items-start gap-2">
              <span className="font-semibold opacity-60 min-w-[18px]">{it.n}.</span>
              <Inline text={it.t} />
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph: join consecutive plain lines, keeping line breaks
    const para: string[] = [];
    while (i < lines.length) {
      const t = (lines[i] ?? "").trim();
      if (
        !t ||
        /^#{1,6}\s+/.test(t) ||
        /^[•\-*]\s+/.test(t) ||
        /^\d+\.\s+/.test(t) ||
        /^\[[ xX]\]\s+/.test(t) ||
        t.startsWith(">") ||
        (t.startsWith("|") && t.endsWith("|")) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(t)
      )
        break;
      para.push(t);
      i++;
    }
    out.push(
      <p
        key={key}
        className={`my-2 leading-relaxed ${body}`}
        dangerouslySetInnerHTML={{ __html: para.map(renderInlineMarkdown).join("<br />") }}
      />
    );
  }

  return <div className={`rich-description ${className}`}>{out}</div>;
};

export default RichDescription;
