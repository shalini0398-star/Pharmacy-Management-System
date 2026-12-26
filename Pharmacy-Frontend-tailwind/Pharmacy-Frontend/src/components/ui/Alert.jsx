const STYLES = {
  error: { box: "alert alert-error", icon: "bx-error-circle" },
  success: { box: "alert alert-success", icon: "bx-check-circle" },
  warning: { box: "alert alert-warning", icon: "bx-info-circle" },
};

function Alert({ type = "error", children, className = "" }) {
  const style = STYLES[type] ?? STYLES.error;

  return (
    <div role="alert" className={`${style.box} ${className}`}>
      <i className={`bx ${style.icon} mt-0.5 text-lg`}></i>
      <div className="flex-1">{children}</div>
    </div>
  );
}

export default Alert;
