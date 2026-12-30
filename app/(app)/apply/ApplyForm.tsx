"use client";

import { useEffect, useState } from "react";
import { startTransition, useActionState } from "react";
import CountrySelect from "@/app/components/CountrySelect";
import { applyCandidacy, type ApplyState } from "./actions";

type Option = { value: string; label: string };

export default function ApplyForm({
  sectors,
  regions,
  prefillSector,
  prefillContactName,
  prefill,
  email,
}: {
  sectors: Option[];
  regions: Option[];
  /** Sector pre-selected from ?sector= on the link. */
  prefillSector?: string;
  /** The signed-in user's name, pre-filled as the contact. */
  prefillContactName?: string;
  /** Org details when the user already manages an organization. */
  prefill?: {
    legalName: string;
    entityType: string | null;
    jurisdiction: string | null;
    registeredAddress: string | null;
    website: string | null;
  } | null;
  email?: string;
}) {
  const [state, formAction, pending] = useActionState<ApplyState, FormData>(
    applyCandidacy,
    {},
  );
  const [hasLogo, setHasLogo] = useState(false);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="grid gap-8 max-w-[41.25rem]"
    >
      <fieldset className="grid gap-1">
        <SectionHeading title="Your organization" />
        <Field
          label="Legal name"
          name="legalName"
          required
          defaultValue={prefill?.legalName ?? ""}
          placeholder="ACME Corp."
        />
        <Labeled label="Country / jurisdiction" htmlFor="jurisdiction" required>
          <CountrySelect id="jurisdiction" name="jurisdiction" required defaultValue={prefill?.jurisdiction ?? ""} />
        </Labeled>
        <Field
          label="Website"
          name="website"
          inputMode="url"
          placeholder="example.org"
          defaultValue={prefill?.website ?? ""}
        />
      </fieldset>

      <fieldset className="mt-6 grid gap-1">
        <SectionHeading title="Sector and region" />
        <Labeled label="Sector" htmlFor="sector" required>
          <select id="sector" name="sector" required defaultValue={prefillSector ?? ""}>
            <option value="" disabled>
              Choose a sector…
            </option>
            {sectors.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Labeled>
        <Labeled label="Region" htmlFor="region" required>
          <select id="region" name="region" required defaultValue="">
            <option value="" disabled>
              Choose a region…
            </option>
            {regions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Labeled>
      </fieldset>

      <fieldset className="mt-6 grid gap-1">
        <SectionHeading title="You" />
        <Field
          label="Your name"
          name="contactName"
          required
          defaultValue={prefillContactName ?? ""}
        />
        <Field label="Your role / title" name="contactRole" placeholder="Head of Partnerships, …" />
      </fieldset>

      <details className="disclosure">
        <summary>Optional details: entity type, address, logo</summary>
        <div className="grid gap-1 pt-3 pb-4">
          <Field
            label="Entity type"
            name="entityType"
            placeholder="corporation / university / agency / …"
            defaultValue={prefill?.entityType ?? ""}
          />
          <Field
            label="Registered address"
            name="registeredAddress"
            defaultValue={prefill?.registeredAddress ?? ""}
          />
          <LogoField hasLogo={hasLogo} onPick={setHasLogo} />
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="logoDisplayConsent" className="mt-1" />
            <span>
              The logo may be displayed on veranacouncil.org once the organization
              is seated and listed.
            </span>
          </label>
        </div>
      </details>

      <fieldset className="mt-6 grid gap-3">
        <SectionHeading title="Confirm and send" />
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="socialAnnouncementConsent" className="mt-1" />
          <span>
            The Council may announce the seating of this organization on its
            social channels.
          </span>
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="represent" required className="mt-1" />
          <span>
            I am authorized to submit this expression of interest on behalf of
            the organization, the information is accurate, and I will treat any
            non-public materials shared during vetting as confidential. I
            understand this is <strong>non-binding</strong> and does not commit
            the organization to membership. <Req />
          </span>
        </label>

        {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}

        <div className="mt-3">
          <button type="submit" disabled={pending} className="btn btn-primary">
            {pending ? "Sending…" : "Send application"}
          </button>
        </div>
        <p className="text-sm text-muted">
          {email && `We will write to ${email}. `}Applications sent before
          incorporation are confidential.
        </p>
      </fieldset>
    </form>
  );
}

function SectionHeading({ title }: { title: string }) {
  return (
    <legend className="grid gap-3 mb-5">
      <span className="display text-2xl text-ink">{title}</span>
    </legend>
  );
}

/** Optional org-logo upload with live preview + display-consent gating. */
function LogoField({
  hasLogo,
  onPick,
}: {
  hasLogo: boolean;
  onPick: (has: boolean) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <>
      <div className="form-field">
        <label htmlFor="logo">
          Organization logo <span className="opt">(optional)</span>
        </label>
        <input
          id="logo"
          type="file"
          name="logo"
          accept=".svg,.png,.webp,.jpg,.jpeg,image/svg+xml,image/png,image/webp,image/jpeg"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            onPick(!!file);
            setPreview(file ? URL.createObjectURL(file) : null);
          }}
        />
        <p className="hint">SVG, PNG, WebP or JPG, max 1 MB.</p>
      </div>
      {preview && (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="Logo preview"
            className="h-16 w-16 object-contain border border-rule bg-white p-1"
          />
          <p className="text-xs text-muted">
            Preview. Logos are shown at small sizes, so check it stays legible.
          </p>
        </div>
      )}
      {hasLogo && null}
    </>
  );
}

/** Required-field asterisk. */
function Req() {
  return (
    <span className="text-red-600" aria-hidden="true">
      *
    </span>
  );
}

/** Label wrapper for non-`<input>` controls (selects, CountrySelect). */
function Labeled({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="form-field">
      <label htmlFor={htmlFor}>
        {label}{" "}
        {required ? <Req /> : <span className="opt">(optional)</span>}
      </label>
      {children}
    </div>
  );
}

function Field({
  label,
  name,
  required,
  placeholder,
  defaultValue,
  type = "text",
  inputMode,
}: {
  label: string;
  name: string;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
  type?: string;
  inputMode?: "url";
}) {
  return (
    <div className="form-field">
      <label htmlFor={name}>
        {label}{" "}
        {required ? <Req /> : <span className="opt">(optional)</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        inputMode={inputMode}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue}
      />
    </div>
  );
}
