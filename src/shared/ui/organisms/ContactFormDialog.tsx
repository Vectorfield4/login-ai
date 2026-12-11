import * as Dialog from "@radix-ui/react-dialog";
import * as stylex from "@stylexjs/stylex";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { tokens } from "../../design/tokens.stylex.ts";
import type { AppLang } from "../../hooks/useT";

const FORM_URL = "https://forms.yandex.ru/cloud/6b1c6ab2c45c07a1e9de1f7c?iframe=1";
const OPEN_EVENT = "contact-form:open";

declare global {
  interface Window {
    contactFormDialogReady?: boolean;
  }
}

type OpenContactFormEvent = CustomEvent<{ config?: string }>;

const copy = {
  ru: { title: "Обсудить проект", close: "Закрыть форму" },
  en: { title: "Discuss your project", close: "Close form" },
} as const;

/** Global contact form dialog opened by tracked CTAs from the base layout. */
export function ContactFormDialog({ lang }: { lang: AppLang }) {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState("");
  const text = copy[lang];

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const { config: nextConfig } = (event as OpenContactFormEvent).detail ?? {};
      setConfig(nextConfig ?? "");
      setOpen(true);
    };

    window.addEventListener(OPEN_EVENT, handleOpen);
    window.contactFormDialogReady = true;
    return () => {
      window.removeEventListener(OPEN_EVENT, handleOpen);
      window.contactFormDialogReady = false;
    };
  }, []);

  const iframeUrl = config ? `${FORM_URL}&config=${encodeURIComponent(config)}` : FORM_URL;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay {...stylex.props(styles.overlay)} />
        <Dialog.Content {...stylex.props(styles.content)}>
          <div {...stylex.props(styles.header)}>
            <Dialog.Title {...stylex.props(styles.title)}>{text.title}</Dialog.Title>
            <Dialog.Close asChild>
              <button type="button" aria-label={text.close} {...stylex.props(styles.close)}>
                <X size={20} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>
          {open && (
            <iframe
              key={iframeUrl}
              src={iframeUrl}
              title={text.title}
              loading="lazy"
              {...stylex.props(styles.iframe)}
            />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const styles = stylex.create({
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: tokens.zDrawer,
    backgroundColor: "rgba(0, 0, 0, 0.62)",
  },
  content: {
    position: "fixed",
    zIndex: tokens.zDrawer,
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "min(720px, calc(100vw - 24px))",
    height: "min(860px, calc(100dvh - 24px))",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    borderRadius: tokens.radiusBorder,
    backgroundColor: tokens.colorSurface,
    color: tokens.colorText,
    boxShadow: tokens.shadow8,
    outline: "none",
    "@media (max-width: 600px)": {
      width: "100vw",
      height: "100dvh",
      borderRadius: 0,
    },
  },
  header: {
    flex: "0 0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacing2,
    padding: `${tokens.spacing2} ${tokens.spacing25}`,
    borderBottom: `1px solid ${tokens.colorDivider}`,
  },
  title: { margin: 0, fontSize: "1.125rem", fontWeight: 600 },
  close: {
    width: 40,
    height: 40,
    display: "grid",
    placeItems: "center",
    borderRadius: tokens.radiusShape,
    color: "inherit",
    backgroundColor: "transparent",
    cursor: "pointer",
    ":hover": { backgroundColor: tokens.colorActionHover },
    ":focus-visible": { outline: `2px solid ${tokens.colorPrimary}`, outlineOffset: 2 },
  },
  iframe: {
    flex: "1 1 auto",
    width: "100%",
    minHeight: 0,
    border: 0,
    backgroundColor: "white",
  },
});

export default ContactFormDialog;
