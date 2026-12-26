// Label + input wrapper with an optional icon, hint and error message
function FormField({
  id,
  label,
  icon,
  error,
  hint,
  required = true,
  children,
}) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      <div className="relative">
        {icon && (
          <i
            className={`bx ${icon} pointer-events-none absolute top-3 left-3 text-lg text-muted`}
          ></i>
        )}
        {children}
      </div>

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 text-xs text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export default FormField;
