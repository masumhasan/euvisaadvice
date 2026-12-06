"use client";

import { MAIN_SITE_LINKS } from "@/constants/routes";

interface Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Smaller text for cards in a grid. */
  compact?: boolean;
}

const LINK = "underline hover:text-text-primary";

/** EU digital-content consent: terms plus immediate access and loss of the withdrawal right. Wording: have it legally reviewed. */
export function TermsConsent({ checked, onChange, compact }: Props) {
  return (
    <label className={`flex items-start gap-2 cursor-pointer text-text-secondary ${compact ? "text-[11px]" : "text-[0.8125rem]"}`}>
      <input checked={checked} className="mt-0.5 accent-primary" onChange={(e) => onChange(e.target.checked)} type="checkbox" />
      <span>
        I agree to the{" "}
        <a className={LINK} href={MAIN_SITE_LINKS.terms} rel="noopener noreferrer" target="_blank">
          Terms of Service
        </a>{" "}
        and{" "}
        <a className={LINK} href={MAIN_SITE_LINKS.privacy} rel="noopener noreferrer" target="_blank">
          Privacy Policy
        </a>
        . I want immediate access to this digital content and understand that my right of withdrawal ends once access begins.
      </span>
    </label>
  );
}
