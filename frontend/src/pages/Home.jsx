import { Link } from "react-router";

const features = [
  { title: "Handmade only", text: "Jewellery, pottery, handloom, woodwork and more from local makers." },
  { title: "Accessible for all", text: "Works with screen readers, keyboard and voice." },
  { title: "Sell with ease", text: "A simple seller portal with a guided, step-by-step mode." },
];

const Home = () => {
  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-teal px-6 py-16 text-center sm:px-12">
        <h1 className="text-4xl sm:text-5xl font-bold text-white">
          Handcrafted goods, <span className="text-clay-soft">open to everyone</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-teal-soft">
          An accessible marketplace connecting Sri Lankan craft makers with buyers.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/signup" className="btn btn-primary">Get started</Link>
          <Link to="/login" className="btn border-2 border-white text-white hover:bg-white/10">Login</Link>
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-3" aria-label="Features">
        {features.map((f) => (
          <div key={f.title} className="card">
            <h2 className="text-xl font-bold">{f.title}</h2>
            <p className="mt-2 text-muted">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
};

export default Home;
