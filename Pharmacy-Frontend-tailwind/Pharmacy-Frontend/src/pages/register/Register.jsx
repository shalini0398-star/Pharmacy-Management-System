import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { checkAvailability, registerUser } from "../../service/AuthService";

import AuthLayout from "../../components/auth/AuthLayout";
import Alert from "../../components/ui/Alert";
import FormField from "../../components/ui/FormField";
import PasswordStrength from "../../components/ui/PasswordStrength";
import Spinner from "../../components/ui/Spinner";
import { inputClass } from "../../components/ui/inputClass";

import {
  normalizeMobile,
  sanitizeMobileInput,
  validateAddress,
  validateEmail,
  validateFullName,
  validateMobile,
  validatePassword,
  validateUsername,
} from "../../utils/validation";

const emptyForm = {
  username: "",
  email: "",
  fullName: "",
  mobileNumber: "",
  address: "",
  password: "",
  confirmPassword: "",
};

// Asks the server (after a short pause) whether a value is already registered.
// Returns true only when the answer belongs to the value currently typed.
function useTaken(value, error, param, resultKey) {
  const [result, setResult] = useState({ value: "", taken: false });

  useEffect(() => {
    if (!value || error) {
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const response = await checkAvailability({ [param]: value });

        if (!cancelled) {
          setResult({ value, taken: Boolean(response.data[resultKey]) });
        }
      } catch {
        // not important here - the server checks again when the form is sent
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value, error, param, resultKey]);

  return result.value === value && result.taken;
}

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  // ---------------- rules ----------------

  const rules = {
    username: validateUsername(form.username),
    fullName: validateFullName(form.fullName),
    email: validateEmail(form.email),
    mobileNumber: validateMobile(form.mobileNumber),
    address: validateAddress(form.address),
    password: validatePassword(form.password),
    confirmPassword:
      form.confirmPassword !== form.password ? "Passwords do not match" : "",
  };

  const usernameTaken = useTaken(
    form.username.trim(), rules.username, "username", "usernameTaken");
  const emailTaken = useTaken(
    form.email.trim().toLowerCase(), rules.email, "email", "emailTaken");
  const mobileTaken = useTaken(
    normalizeMobile(form.mobileNumber), rules.mobileNumber, "mobile", "mobileTaken");

  const takenErrors = {
    username: usernameTaken ? "This username is already taken" : "",
    email: emailTaken ? "This email is already registered" : "",
    mobileNumber: mobileTaken ? "This mobile number is already registered" : "",
  };

  // message shown under a field: server answer first, then our own checks
  const errorFor = (name) => {
    if (!touched[name] && !submitted) {
      return "";
    }

    return serverErrors[name] || rules[name] || takenErrors[name] || "";
  };

  const hasProblems =
    Object.values(rules).some(Boolean) ||
    Object.values(takenErrors).some(Boolean);

  // ---------------- handlers ----------------

  const handleChange = (event) => {
    const { name } = event.target;

    // the mobile number box only takes digits
    const value =
      name === "mobileNumber"
        ? sanitizeMobileInput(event.target.value)
        : event.target.value;

    setForm((prev) => ({ ...prev, [name]: value }));

    // the server message belongs to the old value
    if (serverErrors[name]) {
      setServerErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleBlur = (event) => {
    setTouched((prev) => ({ ...prev, [event.target.name]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitted(true);
    setFormError("");

    if (hasProblems) {
      setFormError("Please fix the highlighted fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await registerUser({
        username: form.username.trim(),
        email: form.email.trim().toLowerCase(),
        fullName: form.fullName.trim(),
        mobileNumber: normalizeMobile(form.mobileNumber),
        address: form.address.trim(),
        password: form.password,
      });

      setSuccess(
        typeof response.data === "string"
          ? response.data
          : "Registration successful"
      );
    } catch (error) {
      const data = error.response?.data;

      if (data?.errors) {
        setServerErrors(data.errors);
        setFormError("Please fix the highlighted fields.");
      } else {
        setFormError(
          data?.message || "Registration failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // after a successful registration, go to the login page
  useEffect(() => {
    if (!success) {
      return;
    }

    const timer = setTimeout(() => navigate("/login"), 3000);

    return () => clearTimeout(timer);
  }, [success, navigate]);

  // ---------------- success screen ----------------

  if (success) {
    return (
      <AuthLayout>
        <div className="card w-full max-w-md p-8 text-center sm:p-10">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10 text-4xl text-primary">
            <i className="bx bx-check"></i>
          </span>

          <h1 className="mt-4 text-2xl font-semibold">Account created</h1>

          <p className="mt-2 text-muted">
            Welcome to MediCare! Taking you to the login page...
          </p>

          <Link to="/login" className="btn btn-primary mt-6">
            Login now
          </Link>
        </div>
      </AuthLayout>
    );
  }

  // ---------------- form ----------------

  return (
    <AuthLayout>
      <div className="card w-full max-w-2xl p-6 sm:p-10">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold">Create your account</h1>

          <p className="mt-1 text-muted">
            Your details are used to deliver your orders.
          </p>
        </div>

        {formError && <Alert className="mb-5">{formError}</Alert>}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              id="fullName"
              label="Full name"
              icon="bx-id-card"
              error={errorFor("fullName")}
            >
              <input
                id="fullName"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                onBlur={handleBlur}
                className={inputClass(errorFor("fullName"))}
                placeholder="Your full name"
                autoComplete="name"
                maxLength={100}
                aria-invalid={Boolean(errorFor("fullName"))}
                aria-describedby="fullName-error"
              />
            </FormField>

            <FormField
              id="username"
              label="Username"
              icon="bx-user"
              error={errorFor("username")}
              hint="Letters, numbers, dot or underscore"
            >
              <input
                id="username"
                name="username"
                value={form.username}
                onChange={handleChange}
                onBlur={handleBlur}
                className={inputClass(errorFor("username"))}
                placeholder="Choose a username"
                autoComplete="username"
                maxLength={30}
                aria-invalid={Boolean(errorFor("username"))}
                aria-describedby="username-error"
              />
            </FormField>

            <FormField
              id="email"
              label="Email"
              icon="bx-envelope"
              error={errorFor("email")}
            >
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                className={inputClass(errorFor("email"))}
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={150}
                aria-invalid={Boolean(errorFor("email"))}
                aria-describedby="email-error"
              />
            </FormField>

            <FormField
              id="mobileNumber"
              label="Mobile number"
              icon="bx-phone"
              error={errorFor("mobileNumber")}
            >
              <input
                id="mobileNumber"
                name="mobileNumber"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                value={form.mobileNumber}
                onChange={handleChange}
                onBlur={handleBlur}
                className={inputClass(errorFor("mobileNumber"))}
                placeholder="10 digit mobile number (numbers only)"
                autoComplete="tel"
                maxLength={10}
                aria-invalid={Boolean(errorFor("mobileNumber"))}
                aria-describedby="mobileNumber-error"
              />
            </FormField>
          </div>

          <FormField
            id="address"
            label="Delivery address"
            icon="bx-map"
            error={errorFor("address")}
          >
            <textarea
              id="address"
              name="address"
              value={form.address}
              onChange={handleChange}
              onBlur={handleBlur}
              rows="3"
              maxLength={255}
              className={inputClass(errorFor("address"))}
              placeholder="House / flat number, street, area, city, PIN code"
              autoComplete="street-address"
              aria-invalid={Boolean(errorFor("address"))}
              aria-describedby="address-error"
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              id="password"
              label="Password"
              icon="bx-lock-alt"
              error={errorFor("password")}
              hint="At least 8 characters with a letter and a number"
            >
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${inputClass(errorFor("password"))} pr-11`}
                placeholder="Create a password"
                autoComplete="new-password"
                maxLength={72}
                aria-invalid={Boolean(errorFor("password"))}
                aria-describedby="password-error"
              />

              <button
                type="button"
                onClick={() => setShowPassword((show) => !show)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-xl text-muted hover:text-text dark:hover:text-dark-text"
              >
                <i className={`bx ${showPassword ? "bx-hide" : "bx-show"}`}></i>
              </button>
            </FormField>

            <FormField
              id="confirmPassword"
              label="Confirm password"
              icon="bx-lock"
              error={errorFor("confirmPassword")}
            >
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                className={inputClass(errorFor("confirmPassword"))}
                placeholder="Type the password again"
                autoComplete="new-password"
                maxLength={72}
                aria-invalid={Boolean(errorFor("confirmPassword"))}
                aria-describedby="confirmPassword-error"
              />
            </FormField>
          </div>

          <PasswordStrength password={form.password} />

          <button
            type="submit"
            className="btn btn-primary btn-lg w-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner className="size-4" />
                Creating account...
              </>
            ) : (
              "Create account"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Login
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export default Register;
