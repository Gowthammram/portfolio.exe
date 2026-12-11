"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Mail,
} from "lucide-react";
import { ScrollReveal } from "@/components/effects/ScrollReveal";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { sanitizeSafeHref } from "@/lib/content/urls";
import type { SocialLinkItem } from "@/types/portfolio";

interface ContactSectionProps {
  contacts: SocialLinkItem[];
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14m-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 00-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

const platformIcon = (platform: SocialLinkItem["platform"]) => {
  switch (platform) {
    case "Email":
      return Mail;
    case "GitHub":
      return GitHubIcon;
    case "LinkedIn":
      return LinkedInIcon;
    default:
      return Globe;
  }
};

/** Displays configurable Email, GitHub, LinkedIn, and additional social channels. */
export function ContactSection({ contacts }: ContactSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <section
      id="contact"
      className="section-rhythm bg-[var(--bg-charcoal)]/40"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="space-y-3">
            <SectionLabel index="08" label="Contact" accent="green" />
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Connect &amp; Channels
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Reach out for collaborations, learning opportunities, or software
              and AI/ML discussions. All channels are configurable in the Admin
              Dashboard.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {contacts.map((contact, index) => {
            const Icon = platformIcon(contact.platform);
            const accent = index % 2 === 0 ? "green" : "cyan";
            const safeHref = sanitizeSafeHref(contact.href, {
              allowMailto: contact.platform === "Email",
            });
            const isConfigured = Boolean(safeHref) && !contact.isPlaceholder;

            return (
              <ScrollReveal key={contact.id} delay={index * 0.05}>
                <InteractiveCard accent={accent} className="flex h-full flex-col justify-between p-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                          accent === "green"
                            ? "border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]"
                            : "border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary)]/10 text-[var(--accent-secondary)]"
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
                        {contact.platform}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                        {contact.label}
                      </h3>
                      <p className="mt-1 break-all text-xs leading-relaxed text-[var(--text-secondary)]">
                        {contact.value}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-white/[0.07] pt-3 font-mono text-[11px]">
                    {isConfigured && safeHref ? (
                      <div className="flex items-center justify-between gap-2">
                        <a
                          href={safeHref}
                          target={contact.platform === "Email" ? undefined : "_blank"}
                          rel={
                            contact.platform === "Email"
                              ? undefined
                              : "noopener noreferrer"
                          }
                          className="inline-flex items-center gap-1.5 text-[var(--accent-primary)] hover:underline"
                        >
                          <span>Open</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                        {contact.platform === "Email" && (
                          <button
                            type="button"
                            onClick={() => handleCopy(contact.id, contact.value)}
                            className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--accent-secondary)]"
                          >
                            {copiedId === contact.id ? (
                              <>
                                <Check className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-[var(--text-muted)]">
                        Editable in Admin CMS
                      </span>
                    )}
                  </div>
                </InteractiveCard>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
