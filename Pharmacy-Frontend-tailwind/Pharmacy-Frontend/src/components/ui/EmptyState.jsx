function EmptyState({ icon = "bx-cart", title, text, children }) {
  return (
    <div className="card mx-auto max-w-lg px-6 py-12 text-center">
      <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary/10 text-5xl text-primary">
        <i className={`bx ${icon}`}></i>
      </span>
      <h3 className="mt-5 text-xl font-semibold">{title}</h3>
      {text && <p className="mt-1.5 text-muted">{text}</p>}
      {children && <div className="mt-6 flex justify-center gap-3">{children}</div>}
    </div>
  );
}

export default EmptyState;
