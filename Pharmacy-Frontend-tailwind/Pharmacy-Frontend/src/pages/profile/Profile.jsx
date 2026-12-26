import { useContext, useState } from "react";
import { Link } from "react-router-dom";

import { AuthContext } from "../../context/AuthContext";
import { changePassword, updateProfile } from "../../service/AuthService";

import Alert from "../../components/ui/Alert";
import EmptyState from "../../components/ui/EmptyState";
import FormField from "../../components/ui/FormField";
import PageLoader from "../../components/ui/PageLoader";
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
} from "../../utils/validation";

// ------------------------------------------------------------
// Personal details
// ------------------------------------------------------------

function DetailsForm({ user }) {
  const { setUser } = useContext(AuthContext);

  const [form, setForm] = useState({
    fullName: user.fullName ?? "",
    email: user.email ?? "",
    mobileNumber: user.mobileNumber ?? "",
    address: user.address ?? "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const rules = {
    fullName: validateFullName(form.fullName),
    email: validateEmail(form.email),
    mobileNumber: validateMobile(form.mobileNumber),
    address: validateAddress(form.address),
  };

  const errorFor = (name) =>
    serverErrors[name] || (submitted ? rules[name] : "") || "";

  const handleChange = (event) => {
    const { name } = event.target;

    // the mobile number box only takes digits
    const value =
      name === "mobileNumber"
        ? sanitizeMobileInput(event.target.value)
        : event.target.value;

    setForm((prev) => ({ ...prev, [name]: value }));
    setSuccess("");

    if (serverErrors[name]) {
      setServerErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitted(true);
    setError("");
    setSuccess("");

    if (Object.values(rules).some(Boolean)) {
      setError("Please fix the highlighted fields.");
      return;
    }

    setSaving(true);

    try {
      const response = await updateProfile(
        {
          fullName: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          mobileNumber: normalizeMobile(form.mobileNumber),
          address: form.address.trim(),
        },
        localStorage.getItem("authToken")
      );

      // the navbar, cart and checkout use the saved details
      setUser(response.data);

      setForm({
        fullName: response.data.fullName ?? "",
        email: response.data.email ?? "",
        mobileNumber: response.data.mobileNumber ?? "",
        address: response.data.address ?? "",
      });

      setSuccess("Your details have been saved.");
    } catch (err) {
      const data = err.response?.data;

      if (data?.errors) {
        setServerErrors(data.errors);
        setError("Please fix the highlighted fields.");
      } else {
        setError(data?.message || "Unable to save your details");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-6">
      <div>
        <h2 className="text-lg font-semibold">Personal details</h2>
        <p className="text-sm text-muted">
          Username: <span className="font-medium">{user.username}</span>
        </p>
      </div>

      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="fullName" label="Full name" icon="bx-id-card" error={errorFor("fullName")}>
          <input
            id="fullName"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            className={inputClass(errorFor("fullName"))}
            autoComplete="name"
            maxLength={100}
            aria-describedby="fullName-error"
          />
        </FormField>

        <FormField id="email" label="Email" icon="bx-envelope" error={errorFor("email")}>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className={inputClass(errorFor("email"))}
            autoComplete="email"
            maxLength={150}
            aria-describedby="email-error"
          />
        </FormField>

        <FormField id="mobileNumber" label="Mobile number" icon="bx-phone" error={errorFor("mobileNumber")}>
          <input
            id="mobileNumber"
            name="mobileNumber"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            value={form.mobileNumber}
            onChange={handleChange}
            className={inputClass(errorFor("mobileNumber"))}
            autoComplete="tel"
            maxLength={10}
            aria-describedby="mobileNumber-error"
          />
        </FormField>
      </div>

      <FormField id="address" label="Delivery address" icon="bx-map" error={errorFor("address")}>
        <textarea
          id="address"
          name="address"
          value={form.address}
          onChange={handleChange}
          rows="3"
          maxLength={255}
          className={inputClass(errorFor("address"))}
          autoComplete="street-address"
          aria-describedby="address-error"
        />
      </FormField>

      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? (
          <>
            <Spinner className="size-4" />
            Saving...
          </>
        ) : (
          "Save changes"
        )}
      </button>
    </form>
  );
}

// ------------------------------------------------------------
// Change password
// ------------------------------------------------------------

const emptyPasswords = { currentPassword: "", newPassword: "", confirmPassword: "" };

function PasswordForm() {
  const [form, setForm] = useState(emptyPasswords);
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const rules = {
    currentPassword: form.currentPassword ? "" : "Enter your current password",
    newPassword: validatePassword(form.newPassword),
    confirmPassword:
      form.confirmPassword !== form.newPassword ? "Passwords do not match" : "",
  };

  const errorFor = (name) =>
    serverErrors[name] || (submitted ? rules[name] : "") || "";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({ ...prev, [name]: value }));
    setSuccess("");

    if (serverErrors[name]) {
      setServerErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitted(true);
    setError("");
    setSuccess("");

    if (Object.values(rules).some(Boolean)) {
      setError("Please fix the highlighted fields.");
      return;
    }

    setSaving(true);

    try {
      const response = await changePassword(
        {
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        },
        localStorage.getItem("authToken")
      );

      setSuccess(response.data?.message || "Password changed successfully");
      setForm(emptyPasswords);
      setSubmitted(false);
    } catch (err) {
      const data = err.response?.data;

      if (data?.errors) {
        setServerErrors(data.errors);
        setError("Please fix the highlighted fields.");
      } else {
        setError(data?.message || "Unable to change the password");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-5 p-6">
      <h2 className="text-lg font-semibold">Change password</h2>

      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <FormField id="currentPassword" label="Current password" icon="bx-lock" error={errorFor("currentPassword")}>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          value={form.currentPassword}
          onChange={handleChange}
          className={inputClass(errorFor("currentPassword"))}
          autoComplete="current-password"
          aria-describedby="currentPassword-error"
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="newPassword"
          label="New password"
          icon="bx-lock-alt"
          error={errorFor("newPassword")}
          hint="At least 8 characters with a letter and a number"
        >
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            value={form.newPassword}
            onChange={handleChange}
            className={inputClass(errorFor("newPassword"))}
            autoComplete="new-password"
            maxLength={72}
            aria-describedby="newPassword-error"
          />
        </FormField>

        <FormField id="confirmPassword" label="Confirm new password" icon="bx-lock-alt" error={errorFor("confirmPassword")}>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            className={inputClass(errorFor("confirmPassword"))}
            autoComplete="new-password"
            maxLength={72}
            aria-describedby="confirmPassword-error"
          />
        </FormField>
      </div>

      <PasswordStrength password={form.newPassword} />

      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? (
          <>
            <Spinner className="size-4" />
            Updating...
          </>
        ) : (
          "Update password"
        )}
      </button>
    </form>
  );
}

// ------------------------------------------------------------
// Page
// ------------------------------------------------------------

function Profile() {
  const { user, isAuthenticated, loading } = useContext(AuthContext);

  if (loading) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return (
      <div className="page-container py-16">
        <EmptyState
          icon="bx-user"
          title="Login Required"
          text="Please login to see your profile."
        >
          <Link to="/login" className="btn btn-primary">
            Login
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="page-container max-w-3xl py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold sm:text-3xl">My Profile</h1>

        {/* only admins see this; the navbar has no admin link */}
        {user?.role === "ADMIN" && (
          <Link to="/admin" className="btn btn-outline">
            <i className="bx bx-cog"></i>
            Open admin panel
          </Link>
        )}
      </div>

      <div className="space-y-6">
        <DetailsForm key={user.id} user={user} />
        <PasswordForm />
      </div>
    </div>
  );
}

export default Profile;
