import { Link } from "react-router-dom";

const values = [
  {
    icon: "bx-shield-quarter",
    title: "Genuine Products",
    text: "Medicines and healthcare products sourced from trusted manufacturers.",
  },
  {
    icon: "bx-package",
    title: "Convenient Delivery",
    text: "Order from home and get your essentials delivered to your door.",
  },
  {
    icon: "bx-lock-alt",
    title: "Safe & Secure",
    text: "Protected sign-in, safe online payments and a cash on delivery option.",
  },
];

function About() {
  return (
    <div>
      <section className="border-b border-border bg-surface py-14 dark:border-white/10 dark:bg-dark-surface">
        <div className="page-container max-w-3xl text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-lg bg-primary text-3xl text-white shadow-lg">
            <i className="bx bx-plus-medical"></i>
          </span>

          <h1 className="mt-5 text-3xl font-bold sm:text-4xl">
            About MediCare
          </h1>

          <p className="mt-3 text-lg text-muted">
            MediCare is an online pharmacy built to make everyday healthcare
            simple, reliable and convenient.
          </p>
        </div>
      </section>

      <section className="page-container max-w-5xl py-14">
        <div className="card p-6 sm:p-10">
          <h2 className="text-2xl font-bold">Our Mission</h2>

          <p className="mt-3 leading-relaxed text-muted">
            We want everyone to be able to find genuine medicines and
            healthcare products without long queues or guesswork. Browse the
            catalogue, check what is in stock, add what you need to your cart
            and checkout in a few steps.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {values.map((value) => (
            <div key={value.title} className="card p-7 text-center">
              <span className="mx-auto flex size-16 items-center justify-center rounded-lg bg-primary/10 text-4xl text-primary">
                <i className={`bx ${value.icon}`}></i>
              </span>

              <h3 className="mt-5 text-xl font-semibold">{value.title}</h3>
              <p className="mt-2 text-muted">{value.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/products" className="btn btn-primary btn-lg">
            <i className="bx bx-capsule"></i>
            Shop Medicines
          </Link>

          <Link to="/contact" className="btn btn-outline btn-lg">
            <i className="bx bx-envelope"></i>
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}

export default About;
