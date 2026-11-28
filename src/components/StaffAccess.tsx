import { useEffect, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { currentStaff, login, logout } from "@/lib/backend/functions";
import { useLang } from "@/i18n/LanguageProvider";

export type StaffUser = { id: string; name: string; email: string; role: string };

const field =
  "w-full border border-input bg-surface/60 px-4 py-3 text-sm outline-none focus:border-primary";

export function StaffAccess({
  allowedRoles,
  title,
  children,
}: {
  allowedRoles: readonly string[];
  title: string;
  children: (staff: StaffUser) => ReactNode;
}) {
  const { lang } = useLang();
  const copy =
    lang === "en"
      ? {
          checking: "Checking staff access…",
          workspace: "Staff workspace",
          signInInfo: "Sign in with your restaurant staff account.",
          email: "Email",
          password: "Password",
          signingIn: "Signing in…",
          signIn: "Sign in",
          restricted: "Access restricted",
          unavailable: "This workspace is not available for your role.",
          signedIn: "Signed in as",
          signOut: "Sign out",
          error: "Unable to sign in.",
        }
      : {
          checking: "Mitarbeiterzugang wird geprüft…",
          workspace: "Mitarbeiterbereich",
          signInInfo: "Melden Sie sich mit Ihrem Mitarbeiterkonto an.",
          email: "E-Mail",
          password: "Passwort",
          signingIn: "Anmeldung läuft…",
          signIn: "Anmelden",
          restricted: "Zugang eingeschränkt",
          unavailable: "Dieser Bereich ist für Ihre Rolle nicht verfügbar.",
          signedIn: "Angemeldet als",
          signOut: "Abmelden",
          error: "Anmeldung nicht möglich.",
        };
  const getCurrentStaff = useServerFn(currentStaff);
  const signIn = useServerFn(login);
  const signOut = useServerFn(logout);
  const [staff, setStaff] = useState<StaffUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void getCurrentStaff().then((user) => {
      setStaff(user);
      setChecking(false);
    });
  }, [getCurrentStaff]);

  if (checking)
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-sm text-muted-foreground">
        {copy.checking}
      </div>
    );

  if (!staff) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 sm:py-28">
        <p className="eyebrow">{copy.workspace}</p>
        <h1 className="font-display mt-4 text-5xl">{title}</h1>
        <p className="mt-5 text-muted-foreground">{copy.signInInfo}</p>
        <form
          className="mt-8 grid gap-4"
          onSubmit={async (event) => {
            event.preventDefault();
            setSubmitting(true);
            try {
              const user = await signIn({ data: { email, password } });
              setStaff(user);
              window.dispatchEvent(new Event("surya:staff-session-changed"));
              setPassword("");
            } catch (error) {
              toast.error(error instanceof Error ? error.message : copy.error);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          <input
            className={field}
            required
            type="email"
            placeholder={copy.email}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <input
            className={field}
            required
            type="password"
            placeholder={copy.password}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button
            disabled={submitting}
            type="submit"
            className="gradient-ember px-6 py-4 text-xs font-semibold tracking-[0.18em] text-primary-foreground uppercase"
          >
            {submitting ? copy.signingIn : copy.signIn}
          </button>
        </form>
      </div>
    );
  }

  if (!allowedRoles.includes(staff.role)) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <p className="eyebrow">{copy.restricted}</p>
        <h1 className="font-display mt-4 text-5xl">
          {copy.unavailable}
        </h1>
      </div>
    );
  }

  return (
    <>
      <div className="border-b border-border bg-surface/40">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 text-xs sm:px-6">
          <span className="text-muted-foreground">
            {copy.signedIn} <b className="text-foreground">{staff.name}</b> · {staff.role}
          </span>
          <button
            className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
            onClick={async () => {
              await signOut();
              setStaff(null);
              window.dispatchEvent(new Event("surya:staff-session-changed"));
            }}
          >
            {copy.signOut}
          </button>
        </div>
      </div>
      {children(staff)}
    </>
  );
}
