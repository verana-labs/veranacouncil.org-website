"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import UserMenu, { type MeUser, type MeAction } from "@/app/components/UserMenu";
import ThemeToggle from "@/app/components/ThemeToggle";
import { CouncilLogo } from "@/app/components/Logo";
import { LinkPending } from "@/app/components/LinkPending";

type Me = { user: MeUser | null; actions: MeAction[]; isMember: boolean };

const APPLYING = ["/apply", "/apply-observer", "/login"];

const NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/join", label: "What a seat involves" },
  { href: "/council-bodies", label: "Governance" },
  { href: "/members", label: "Members" },
];

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const [hidden, setHidden] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [me, setMe] = useState<Me | undefined>(undefined);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then(setMe)
      .catch(() => setMe({ user: null, actions: [], isMember: false }));
  }, [pathname]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-member", !!me?.isMember);
  }, [me]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setAtTop(y < 8);
      if (Math.abs(y - last) < 8) return;
      setHidden(y > last && y > 160);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      burger.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && setOpen(false);
    const behind = document.querySelectorAll<HTMLElement>("main, .site-footer");
    behind.forEach((el) => (el.inert = true));
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      behind.forEach((el) => (el.inert = false));
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const canApply = !me?.isMember && !APPLYING.includes(pathname);

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      <header
        className="site-nav"
        data-hidden={hidden && !open}
        data-over={pathname === "/" && atTop && !open}
      >
        <div className="wrap site-nav-in">
          <div className="nav-main">
            <Link href="/" aria-label="Verana Council home">
              <CouncilLogo />
            </Link>

            <nav className="nav-links" aria-label="Primary">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="nav-link"
                  aria-current={isActive(link.href) ? "page" : undefined}
                >
                  {link.label}
                  <LinkPending />
                </Link>
              ))}
            </nav>
          </div>

          <div className="nav-side">
            <ThemeToggle />
            {me === undefined ? null : me.user ? (
              <UserMenu user={me.user} actions={me.actions} />
            ) : (
              <Link href="/login" className="nav-link">
                Sign in
              </Link>
            )}
            {canApply && (
              <Link href="/apply" className="btn btn-primary">
                Apply
              </Link>
            )}
          </div>

          <div className="nav-small">
            {canApply && (
              <Link href="/apply" className="btn btn-primary">
                Apply
              </Link>
            )}
            <button
              ref={burger}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="burger"
            >
              <i />
              <i />
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" className="menu" data-open={open} inert={!open}>
        <nav aria-label="Mobile">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="display menu-main"
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="menu-side">
          {me?.user ? (
            <>
              <span className="max-w-full truncate py-2 text-sm text-muted">
                {me.user.email}
              </span>
              {me.actions.map((a) => (
                <Link key={a.href} href={a.href} onClick={() => setOpen(false)}>
                  {a.label}
                </Link>
              ))}
              <button type="button" onClick={() => signOut({ callbackUrl: "/" })}>
                Sign out
              </button>
            </>
          ) : (
            me && (
              <Link href="/login" onClick={() => setOpen(false)}>
                Sign in
              </Link>
            )
          )}
          <Link href="/contact" onClick={() => setOpen(false)}>
            Contact
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </>
  );
}
