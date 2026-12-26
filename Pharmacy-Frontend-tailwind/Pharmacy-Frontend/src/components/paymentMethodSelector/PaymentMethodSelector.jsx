const OPTIONS = [
  {
    value: "ONLINE",
    icon: "bx-credit-card",
    title: "Pay Online",
    text: "UPI, cards, net banking",
  },
  {
    value: "COD",
    icon: "bx-money",
    title: "Cash on Delivery",
    text: "Pay when your order arrives",
  },
];

function PaymentMethodSelector({ value, onChange, disabled = false }) {
  return (
    <fieldset className="mb-5" disabled={disabled}>
      <legend className="mb-2 text-sm font-semibold">Payment Method</legend>

      <div className="space-y-2">
        {OPTIONS.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 transition hover:border-primary/50 has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 dark:border-white/10"
          >
            <input
              type="radio"
              name="paymentMethod"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="size-4 accent-primary"
            />

            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xl text-primary">
              <i className={`bx ${option.icon}`}></i>
            </span>

            <span className="leading-tight">
              <span className="block text-sm font-semibold">{option.title}</span>
              <span className="block text-xs text-muted">{option.text}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default PaymentMethodSelector;
