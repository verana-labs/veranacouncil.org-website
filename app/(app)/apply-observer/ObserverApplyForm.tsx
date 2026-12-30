"use client";

import { useEffect, useState } from "react";
import { startTransition, useActionState } from "react";
import CountrySelect from "@/app/components/CountrySelect";
import { applyObserver, type ObserverApplyState } from "./actions";

export default function ObserverApplyForm({
  prefillContactName,
  prefill,
  email,
}: {
  prefillContactName?: string;
  prefill?: {
    legalName: string;
    entityType: string | null;
    jurisdiction: string | null;
    registeredAddress: string | null;
    website: string | null;
  } | null;
  email?: string;
}) {
  const [state, formAction, pending] = useActionState<ObserverApplyState, FormData>(
    applyObserver,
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
          placeholder="Ministry of …"
        />
        <Labeled label="Country / jurisdiction" htmlFor="jurisdiction" required>
          <CountrySelect id="jurisdiction" name="jurisdiction" required defaultValue={prefill?.jurisdiction ?? ""} />
        </Labeled>
        <Field
          label="Website"
          name="website"
          inputMode="url"
          placeholder="example.gov"
          defaultValue={prefill?.website ?? ""}
        />
      </fieldset>

      <fieldset className="mt-6 grid gap-1">
        <SectionHeading title="You" />
        <Field
          label="Your name"
          name="contactName"
          required
          defaultValue={prefillContactName ?? ""}
        />
        <Field label="Your role / title" name="contactRole" placeholder="Director of …" />
      </fieldset>

      <details className="disclosure">
        <summary>Optional details: entity type, address, logo</summary>
        <div className="grid gap-1 pt-3 pb-4">
          <Field
            label="Entity type"
            name="entityType"
            placeholder="government agency / multilateral body / …"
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
              is accepted and listed.
            </span>
          </label>
        </div>
      </details>

      <fieldset className="mt-6 grid gap-3">
        <SectionHeading title="Confirm and send" />
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="socialAnnouncementConsent" className="mt-1" />
          <span>
            The Council may announce this organization&rsquo;s participation on its
            social channels.
          </span>
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="represent" required className="mt-1" />
          <span>
            I am authorized to submit this application on behalf of the
            organization, the information is accurate, and I will treat any
            non-public materials shared during review as confidential. I
            understand this is <strong>non-binding</strong>. <Req />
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

/** Optional org-logo upload with live preview. */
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

function Req() {
  return (
    <span className="text-red-600" aria-hidden="true">
      *
    </span>
  );
}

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
