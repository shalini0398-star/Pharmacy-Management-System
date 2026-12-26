import { useContext, useState } from "react";

import { AuthContext } from "../../context/AuthContext.jsx";
import { CONTACT } from "../../constants/contact.js";
import { sendContactMessage } from "../../service/contactService.jsx";

import Alert from "../../components/ui/Alert.jsx";
import Spinner from "../../components/ui/Spinner.jsx";

// Only the details filled in src/constants/contact.js are shown
const items = [
  {
    key: "email",
    icon: "bx-envelope",
    label: "Email",
    href: CONTACT.email ? `mailto:${CONTACT.email}` : "",
  },
  {
    key: "phone",
    icon: "bx-phone",
    label: "Phone",
    href: CONTACT.phone ? `tel:${CONTACT.phone.replace(/\s+/g, "")}` : "",
  },
  { key: "address", icon: "bx-map", label: "Address" },
  { key: "hours", icon: "bx-time-five", label: "Working hours" },
].filter((item) => CONTACT[item.key]);

function Contact() {
  const { user } = useContext(AuthContext);

  // name and email are filled in for logged-in customers (they can edit them)
  const [form, setForm] = useState({
    name: user?.fullName ?? "",
    email: user?.email ?? "",
    phone: "",
    message: "",
  });

  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name } = event.target;

    // the phone box only takes digits
    const value =
      name === "phone"
        ? event.target.value.replace(/\D/g, "").slice(0, 15)
        : event.target.value;

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSuccess("");
    setError("");
    setSending(true);

    try {
      const response = await sendContactMessage(form);

      setSuccess(
        response.data?.message || "Thank you! Your message has been sent."
      );

      // keep name / email, clear the rest
      setForm((prev) => ({ ...prev, phone: "", message: "" }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to send your message. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <section className="border-b border-border bg-surface py-14 dark:border-white/10 dark:bg-dark-surface">
        <div className="page-container max-w-3xl text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">Contact Us</h1>

          <p className="mt-3 text-lg text-muted">
            Have a question about an order or a medicine? Send us a message.
          </p>
        </div>
      </section>

      <section className="page-container max-w-5xl py-12">
        <div
          className={`grid items-start gap-8 ${
            items.length > 0 ? "lg:grid-cols-[3fr_2fr]" : "mx-auto max-w-2xl"
          }`}
        >
          {/* ================= CONTACT FORM ================= */}
          <form onSubmit={handleSubmit} className="card space-y-4 p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Send us a message</h2>

            {success && <Alert type="success">{success}</Alert>}
            {error && <Alert>{error}</Alert>}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label">
                  Your name <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="input"
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="label">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  className="input"
                  autoComplete="email"
                  maxLength={150}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="phone" className="label">
                Phone <span className="text-muted">(optional)</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                value={form.phone}
                onChange={handleChange}
                className="input"
                autoComplete="tel"
                maxLength={20}
              />
            </div>

            <div>
              <label htmlFor="message" className="label">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                id="message"
                name="message"
                value={form.message}
                onChange={handleChange}
                rows="5"
                maxLength={2000}
                className="input"
                placeholder="How can we help you?"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? (
                <>
                  <Spinner className="size-4" />
                  Sending...
                </>
              ) : (
                <>
                  <i className="bx bx-send"></i>
                  Send Message
                </>
              )}
            </button>
          </form>

          {/* ================= CONTACT DETAILS ================= */}
          {items.length > 0 && (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.key} className="card flex items-start gap-4 p-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-2xl text-primary">
                    <i className={`bx ${item.icon}`}></i>
                  </span>

                  <div className="min-w-0">
                    <h2 className="font-semibold">{item.label}</h2>

                    {item.href ? (
                      <a
                        href={item.href}
                        className="mt-1 block break-words text-primary hover:underline"
                      >
                        {CONTACT[item.key]}
                      </a>
                    ) : (
                      <p className="mt-1 break-words text-muted">
                        {CONTACT[item.key]}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Contact;
