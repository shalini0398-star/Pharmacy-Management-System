import { passwordStrength } from "../../utils/validation";

const LABELS = ["", "Weak", "Fair", "Good", "Strong"];
const COLORS = ["", "bg-red-500", "bg-accent", "bg-secondary", "bg-primary"];

// Four small bars under the password box (only a visual hint)
function PasswordStrength({ password }) {
  const score = passwordStrength(password);

  if (!password) {
    return null;
  }

  return (
    <div className="mt-2 flex items-center gap-2" aria-live="polite">
      <div className="flex flex-1 gap-1">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={`h-1 flex-1 rounded-full ${
              step <= score ? COLORS[score] : "bg-border dark:bg-white/10"
            }`}
          ></span>
        ))}
      </div>

      <span className="text-xs text-muted">{LABELS[score]}</span>
    </div>
  );
}

export default PasswordStrength;
