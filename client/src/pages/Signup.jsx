import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Lock, Mail, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!name.trim() || name.trim().length < 2) {
      errs.name = "Name must be at least 2 characters";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Enter a valid email address";
    }
    if (!password || password.length < 6) {
      errs.password = "Password must be at least 6 characters";
    }
    if (password !== confirmPassword) {
      errs.confirmPassword = "Passwords do not match";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await signup({ name: name.trim(), email: email.trim(), password });
      navigate("/", { replace: true });
    } catch (err) {
      setServerError(err.message || "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md rounded-lg border border-border bg-surface p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-fg">
            Create account
          </h1>
          <p className="text-sm text-fg-muted">
            Start private conversations across all domain specialists.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-danger/40 bg-danger/10 p-3.5 text-sm text-danger"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <TextField
            label="Full name"
            type="text"
            required
            leftIcon={<User strokeWidth={1.5} />}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: "" }));
            }}
            error={fieldErrors.name}
            placeholder="Alex Mercer"
            autoComplete="name"
          />

          <TextField
            label="Email"
            type="email"
            required
            leftIcon={<Mail strokeWidth={1.5} />}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
            }}
            error={fieldErrors.email}
            placeholder="you@example.com"
            autoComplete="email"
          />

          <TextField
            label="Password"
            type="password"
            required
            leftIcon={<Lock strokeWidth={1.5} />}
            hint="Minimum 6 characters"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
            }}
            error={fieldErrors.password}
            placeholder="Create password"
            autoComplete="new-password"
          />

          <TextField
            label="Confirm password"
            type="password"
            required
            leftIcon={<Lock strokeWidth={1.5} />}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword) setFieldErrors((p) => ({ ...p, confirmPassword: "" }));
            }}
            error={fieldErrors.confirmPassword}
            placeholder="Repeat password"
            autoComplete="new-password"
          />

          <Button
            type="submit"
            fullWidth
            loading={submitting}
            rightIcon={<ArrowRight strokeWidth={1.5} />}
          >
            {submitting ? "Creating account" : "Create account"}
          </Button>
        </form>

        <p className="border-t border-border pt-4 text-center text-sm text-fg-muted">
          Already registered?{" "}
          <Link
            to="/login"
            className="font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
