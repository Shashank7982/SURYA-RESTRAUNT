import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { login, loginGuestAccount, registerGuestAccount } from "@/lib/backend/functions";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/login")({ component: LoginPage });

const field =
  "w-full border border-input bg-surface/60 px-4 py-3 text-sm outline-none focus:border-primary";

function LoginPage() {
  const { lang } = useLang();
  const copy =
    lang === "en"
      ? {
          account: "Surya account",
          guest: "Guest",
          staff: "Staff",
          guestTitle: "Guest login",
          staffTitle: "Staff login",
          guestInfo: "A guest account is required for table reservations.",
          staffInfo: "For the restaurant team and owner only.",
          signIn: "Sign in",
          create: "Create account",
          newAccount: "Create a new guest account",
          haveAccount: "I already have an account",
          email: "Email",
          phone: "Mobile number",
          password: "Password",
          passwordHint: "At least 8 characters, including one uppercase letter.",
          name: "Name",
          reservation: "Go to reservations",
          wait: "Please wait …",
          staffSignIn: "Staff sign in",
        }
      : {
          account: "Surya Konto",
          guest: "Gäste",
          staff: "Mitarbeiter",
          guestTitle: "Gäste-Login",
          staffTitle: "Mitarbeiter-Login",
          guestInfo: "Ein Gästekonto ist für Tischreservierungen erforderlich.",
          staffInfo: "Nur für Restaurant-Team und Eigentümer.",
          signIn: "Anmelden",
          create: "Konto erstellen",
          newAccount: "Neues Gästekonto erstellen",
          haveAccount: "Ich habe bereits ein Konto",
          email: "E-Mail",
          phone: "Telefonnummer",
          password: "Passwort",
          passwordHint: "Mindestens 8 Zeichen, davon mindestens ein Großbuchstabe.",
          name: "Name",
          reservation: "Zur Reservierung",
          wait: "Bitte warten …",
          staffSignIn: "Mitarbeiter anmelden",
        };
  const router = useRouter();
  const guestLogin = useServerFn(loginGuestAccount);
  const guestRegister = useServerFn(registerGuestAccount);
  const staffLogin = useServerFn(login);
  const [mode, setMode] = useState<"guest" | "staff">("guest");
  const [registering, setRegistering] = useState(false);
  const [guest, setGuest] = useState({ name: "", email: "", phone: "", password: "" });
  const [staff, setStaff] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="mx-auto max-w-md px-4 py-20 sm:py-28">
      <p className="eyebrow">{copy.account}</p>
      <h1 className="font-display mt-4 text-5xl">
        {mode === "guest" ? copy.guestTitle : copy.staffTitle}
      </h1>
      <div className="mt-8 flex border-b border-border text-sm">
        <button
          onClick={() => setMode("guest")}
          className={`px-4 py-3 ${mode === "guest" ? "border-b-2 border-primary text-primary" : "text-muted-foreground"}`}
        >
          {copy.guest}
        </button>
        <button
          onClick={() => setMode("staff")}
          className={`px-4 py-3 ${mode === "staff" ? "border-b-2 border-primary text-primary" : "text-muted-foreground"}`}
        >
          {copy.staff}
        </button>
      </div>
      {mode === "guest" ? (
        <>
          <p className="mt-6 text-sm text-muted-foreground">{copy.guestInfo}</p>
          <form
            className="mt-6 grid gap-3"
            onSubmit={async (event) => {
              event.preventDefault();
              setSubmitting(true);
              try {
                if (registering) await guestRegister({ data: guest });
                else await guestLogin({ data: { email: guest.email, password: guest.password } });
                toast.success(registering ? "Konto erstellt." : "Angemeldet.");
                await router.navigate({ to: "/reservierung" });
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Anmeldung fehlgeschlagen.");
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {registering && (
              <input
                className={field}
                required
                placeholder={copy.name}
                value={guest.name}
                onChange={(event) => setGuest({ ...guest, name: event.target.value })}
              />
            )}
            <input
              className={field}
              required
              type="email"
              pattern="[^@\s]+@[^@\s]+\.[^@\s]+"
              placeholder={copy.email}
              value={guest.email}
              onChange={(event) => setGuest({ ...guest, email: event.target.value })}
            />
            {registering && (
              <input
                className={field}
                required
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                pattern="[0-9]{10}"
                maxLength={10}
                title={copy.phone}
                placeholder={copy.phone}
                value={guest.phone}
                onChange={(event) =>
                  setGuest({ ...guest, phone: event.target.value.replace(/\D/g, "").slice(0, 10) })
                }
              />
            )}
            <input
              className={field}
              required
              minLength={registering ? 8 : undefined}
              pattern={registering ? "(?=.*[A-Z]).{8,}" : undefined}
              title={registering ? copy.passwordHint : undefined}
              type="password"
              placeholder={copy.password}
              value={guest.password}
              onChange={(event) => setGuest({ ...guest, password: event.target.value })}
            />
            {registering && <p className="text-xs text-muted-foreground">{copy.passwordHint}</p>}
            <button
              disabled={submitting}
              className="gradient-ember mt-2 px-6 py-4 text-xs font-semibold tracking-[0.18em] text-primary-foreground uppercase"
            >
              {submitting ? copy.wait : registering ? copy.create : copy.signIn}
            </button>
          </form>
          <button
            className="mt-5 text-sm text-primary underline underline-offset-4"
            onClick={() => setRegistering(!registering)}
          >
            {registering ? copy.haveAccount : copy.newAccount}
          </button>
        </>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted-foreground">{copy.staffInfo}</p>
          <form
            className="mt-6 grid gap-3"
            onSubmit={async (event) => {
              event.preventDefault();
              setSubmitting(true);
              try {
                const user = await staffLogin({ data: staff });
                const to =
                  user.role === "owner"
                    ? "/inhaber"
                    : user.role === "kitchen"
                      ? "/kueche"
                      : "/betrieb";
                window.dispatchEvent(new Event("surya:staff-session-changed"));
                await router.navigate({ to });
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Anmeldung fehlgeschlagen.");
              } finally {
                setSubmitting(false);
              }
            }}
          >
            <input
              className={field}
              required
              type="email"
              pattern="[^@\s]+@[^@\s]+\.[^@\s]+"
              placeholder={copy.email}
              value={staff.email}
              onChange={(event) => setStaff({ ...staff, email: event.target.value })}
            />
            <input
              className={field}
              required
              type="password"
              placeholder={copy.password}
              value={staff.password}
              onChange={(event) => setStaff({ ...staff, password: event.target.value })}
            />
            <button
              disabled={submitting}
              className="gradient-ember mt-2 px-6 py-4 text-xs font-semibold tracking-[0.18em] text-primary-foreground uppercase"
            >
              {submitting ? copy.wait : copy.staffSignIn}
            </button>
          </form>
        </>
      )}
      <Link
        to="/reservierung"
        className="mt-10 block text-sm text-muted-foreground underline underline-offset-4"
      >
        {copy.reservation}
      </Link>
    </div>
  );
}
