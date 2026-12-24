import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";

const features = [
  { title: "Handmade only", text: "Jewellery, pottery, handloom, woodwork and more from local makers." },
  { title: "Accessible for all", text: "Works with screen readers, keyboard and voice." },
  { title: "Sell with ease", text: "A simple seller portal with a guided, step-by-step mode." },
];

const Home = () => {
  const { user } = useAuth();
  const [latestProducts, setLatestProducts] = useState([]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/products", { params: { sort: "newest" } })
      .then((res) => {
        if (!cancelled) setLatestProducts(res.data.products.slice(0, 3));
      })
      .catch(() => {
        // Non-blocking preview on home page
      });
    return () => {
      cancelled = true;
    };
  }, []);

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
          <Link to="/products" className="btn btn-primary">
            Browse crafts
          </Link>
          {!user && (
            <Link to="/signup" className="btn border-2 border-white text-white hover:bg-white/10">
              Create an account
            </Link>
          )}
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

      {latestProducts.length > 0 && (
        <section className="space-y-6" aria-labelledby="latest-crafts-heading">
          <div className="flex items-end justify-between gap-4">
            <h2 id="latest-crafts-heading" className="text-2xl sm:text-3xl font-bold">
              Latest handcrafted goods
            </h2>
            <Link to="/products" className="link text-sm">
              View all &rarr;
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestProducts.map((product) => (
              <ProductCard key={product.product_id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
