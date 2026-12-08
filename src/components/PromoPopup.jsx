"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { z } from "zod";
import "@/styles/promoPopup.css";

const STORAGE_KEY = "bj-promo-popup";
const PROMO_CODE = "BIENVENUE15";
const DELAY_MS = 6000;
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;
const BLOCKED_PREFIXES = ["/admin", "/mon-compte", "/paiement", "/connexion", "/inscription"];

const newsletterSchema = z.object({
  email: z.string().email().max(254),
});

function isBlockedPath(pathname) {
  if (!pathname) return false;
  return BLOCKED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function readPersistence() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    return data;
  } catch {
    return null;
  }
}

function isSuppressed(data) {
  if (!data) return false;
  if (data.status === "subscribed") return true;
  if (data.status === "dismissed" && typeof data.at === "number") {
    return Date.now() - data.at < DISMISS_MS;
  }
  return false;
}

function messageFromResponse(response, data) {
  if (response.status === 409) {
    return data.message || "Cet email est déjà inscrit.";
  }
  if (response.status === 400 && Array.isArray(data.errors)) {
    return "Oups, vérifiez votre adresse email.";
  }
  if (typeof data.message === "string" && data.message.trim()) {
    return data.message;
  }
  return "Une erreur est survenue. Réessayez dans un instant.";
}

export default function PromoPopup() {
  const pathname = usePathname();
  const { status } = useSession();
  const startedAt = useRef(null);
  const captchaRef = useRef(null);
  const emailRef = useRef(null);
  const copyButtonRef = useRef(null);
  const previouslyFocused = useRef(null);
  const dismissedRef = useRef(false);

  const [storageReady, setStorageReady] = useState(false);
  const [suppressed, setSuppressed] = useState(true);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  const siteKey = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY;
  const routeBlocked = isBlockedPath(pathname);
  const eligible =
    storageReady &&
    status === "unauthenticated" &&
    !routeBlocked &&
    !suppressed &&
    !success;

  const visible =
    open &&
    storageReady &&
    status === "unauthenticated" &&
    !routeBlocked &&
    (success || !suppressed);

  useEffect(() => {
    setSuppressed(isSuppressed(readPersistence()));
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!eligible) return undefined;

    if (!startedAt.current) {
      startedAt.current = Date.now();
    }

    const remaining = Math.max(0, DELAY_MS - (Date.now() - startedAt.current));
    const timeoutId = window.setTimeout(() => setOpen(true), remaining);
    return () => window.clearTimeout(timeoutId);
  }, [eligible]);

  const dismiss = useCallback(() => {
    dismissedRef.current = true;
    setOpen(false);
    setSuppressed(true);

    try {
      const current = readPersistence();
      if (current?.status === "subscribed") return;
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ status: "dismissed", at: Date.now() })
      );
    } catch {
      // Le stockage peut être bloqué : la fermeture reste valable pour cette visite.
    }
  }, []);

  useEffect(() => {
    if (!visible) return undefined;

    previouslyFocused.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused.current instanceof HTMLElement) {
        previouslyFocused.current.focus();
      }
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return undefined;

    const focusId = window.setTimeout(() => {
      const target = success ? copyButtonRef.current : emailRef.current;
      target?.focus();
    }, 40);

    const onKeyDown = (event) => {
      if (event.key === "Escape") dismiss();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusId);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [visible, success, dismiss]);

  useEffect(() => {
    if (!copied) return undefined;
    const timeoutId = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeoutId);
  }, [copied]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    setError("");
    dismissedRef.current = false;

    const parsed = newsletterSchema.safeParse({ email: email.trim() });
    if (!parsed.success) {
      setError("Oups, vérifiez votre adresse email.");
      return;
    }

    if (!siteKey || !captchaRef.current) {
      setError("La vérification anti-robot est indisponible. Réessayez dans un instant.");
      return;
    }

    setLoading(true);

    let hcaptchaToken = "";

    try {
      const captchaResult = await captchaRef.current.execute({ async: true });
      hcaptchaToken =
        typeof captchaResult === "string" ? captchaResult : captchaResult?.response || "";
    } catch {
      if (!dismissedRef.current) {
        setError("La vérification anti-robot a échoué. Réessayez.");
      }
      setLoading(false);
      captchaRef.current?.resetCaptcha();
      return;
    }

    if (!hcaptchaToken) {
      if (!dismissedRef.current) {
        setError("La vérification anti-robot a échoué. Réessayez.");
      }
      setLoading(false);
      captchaRef.current?.resetCaptcha();
      return;
    }

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: parsed.data.email, hcaptchaToken }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (!dismissedRef.current) {
          setError(messageFromResponse(response, data));
        }
        return;
      }

      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ status: "subscribed", at: Date.now() })
        );
      } catch {
        // L'affichage du code reste prioritaire si le stockage est indisponible.
      }

      dismissedRef.current = false;
      setEmail("");
      setSuccess(true);
      setSuppressed(false);
      setOpen(true);
    } catch {
      if (!dismissedRef.current) {
        setError("Connexion impossible. Réessayez dans un instant.");
      }
    } finally {
      setLoading(false);
      captchaRef.current?.resetCaptcha();
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopied(true);
      return;
    } catch {
      // Repli si le presse-papiers est bloqué.
    }

    try {
      const helper = document.createElement("textarea");
      helper.value = PROMO_CODE;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.left = "-9999px";
      document.body.appendChild(helper);
      helper.select();
      const didCopy = document.execCommand("copy");
      document.body.removeChild(helper);
      if (didCopy) setCopied(true);
    } catch {
      // Le code reste sélectionnable à la main.
    }
  };

  if (!visible) return null;

  return (
    <div className="promo-popup" onClick={dismiss}>
      <div
        className="promo-popup__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-popup-title"
        aria-describedby="promo-popup-desc"
        onClick={(event) => event.stopPropagation()}
      >
        <span className="promo-popup__blob promo-popup__blob--blue" aria-hidden="true" />
        <span className="promo-popup__blob promo-popup__blob--pink" aria-hidden="true" />

        <button
          type="button"
          className="promo-popup__close"
          onClick={dismiss}
          aria-label="Fermer"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M6 6l12 12M18 6L6 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div className="promo-popup__content">
          {success ? (
            <div className="promo-popup__success" role="status">
              <p className="promo-popup__badge promo-popup__badge--success">C&apos;est noté</p>
              <h2 id="promo-popup-title" className="promo-popup__title">
                Votre code est prêt
              </h2>
              <p id="promo-popup-desc" className="promo-popup__text">
                Merci pour votre inscription. Voici -15&nbsp;% sur votre première location de box.
              </p>
              <p className="promo-popup__code">{PROMO_CODE}</p>
              <button
                ref={copyButtonRef}
                type="button"
                className={`promo-popup__button promo-popup__button--copy${copied ? " is-copied" : ""}`}
                onClick={copyCode}
              >
                {copied ? "Copié !" : "Copier le code"}
              </button>
            </div>
          ) : (
            <>
              <p className="promo-popup__kicker">Louez, Jouez, Échangez !</p>
              <p className="promo-popup__badge">-15%</p>
              <h2 id="promo-popup-title" className="promo-popup__title">
                Votre première box à petit prix
              </h2>
              <p id="promo-popup-desc" className="promo-popup__text">
                -15&nbsp;% sur votre première location de box en échange de votre inscription !
              </p>

              <form className="promo-popup__form" onSubmit={handleSubmit} noValidate>
                <div className="promo-popup__field">
                  <label className="promo-popup__label" htmlFor="promo-popup-email">
                    Votre email
                  </label>
                  <input
                    ref={emailRef}
                    id="promo-popup-email"
                    className="promo-popup__input"
                    type="email"
                    name="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="vous@email.fr"
                    value={email}
                    onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError("");
                  }}
                    required
                    maxLength={254}
                    disabled={loading}
                    aria-invalid={error ? "true" : "false"}
                    aria-describedby={error ? "promo-popup-error" : undefined}
                  />
                </div>

                {siteKey ? (
                  <div className="promo-popup__captcha">
                    <HCaptcha
                      ref={captchaRef}
                      sitekey={siteKey}
                      size="invisible"
                      languageOverride="fr"
                    />
                  </div>
                ) : null}

                {error ? (
                  <p id="promo-popup-error" className="promo-popup__error" role="alert">
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  className="promo-popup__button"
                  disabled={loading}
                  aria-busy={loading}
                >
                  {loading ? "Envoi en cours…" : "Recevoir mes -15%"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
