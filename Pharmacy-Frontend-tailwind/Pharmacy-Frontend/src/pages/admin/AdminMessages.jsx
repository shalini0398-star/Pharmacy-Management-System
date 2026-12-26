import { useEffect, useState } from "react";

import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";

import {
  deleteAdminMessage,
  getAdminMessages,
} from "../../service/adminService";

function AdminMessages() {
  const token = localStorage.getItem("authToken");

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await getAdminMessages(token);

        if (!cancelled) {
          setMessages(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Unable to load messages");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleDelete = async (message) => {
    if (!window.confirm(`Delete the message from ${message.name}?`)) {
      return;
    }

    setError("");

    try {
      await deleteAdminMessage(message.id, token);

      setMessages((prev) => prev.filter((item) => item.id !== message.id));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete message");
    }
  };

  return (
    <div>
      {error && <Alert className="mb-4">{error}</Alert>}

      {loading && (
        <div className="py-16 text-center text-primary">
          <Spinner className="size-7" />
        </div>
      )}

      {!loading && messages.length === 0 && !error && (
        <div className="card p-10 text-center text-muted">
          No messages yet. Messages sent from the Contact Us page appear here.
        </div>
      )}

      <div className="space-y-4">
        {messages.map((message) => (
          <article key={message.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">{message.name}</h3>

                <p className="mt-0.5 flex flex-wrap gap-x-4 text-sm text-muted">
                  <a
                    href={`mailto:${message.email}`}
                    className="text-primary hover:underline"
                  >
                    {message.email}
                  </a>

                  {message.phone && <span>{message.phone}</span>}

                  <span>
                    {new Date(message.createdAt).toLocaleString("en-IN")}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(message)}
                className="btn btn-danger btn-sm"
              >
                <i className="bx bx-trash"></i>
                Delete
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap">
              {message.message}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

export default AdminMessages;
