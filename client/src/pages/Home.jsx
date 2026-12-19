import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaQuoteLeft } from 'react-icons/fa';
import useApi from '../hooks/useApi';
import useSEO from '../hooks/useSEO';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import Newsletter from '../components/Newsletter';
import Rating from '../components/Rating';
import Loader from '../components/Loader';
import { COLLECTIONS } from '../utils/format';

const HERO = 'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=1000&q=75';
const FALLBACK_TESTIMONIALS = [
  { _id: 'a', rating: 5, comment: 'The truffles were heavenly and the packaging felt truly premium.', user: { name: 'Ananya R.' } },
  { _id: 'b', rating: 5, comment: 'Ordered a hamper for my team — everyone loved it. Delivery was on time.', user: { name: 'Rahul M.' } },
  { _id: 'c', rating: 4, comment: 'Rich dark chocolate without bitterness. My new favourite.', user: { name: 'Priya S.' } },
];

function Section({ title, sub, to, params, bg }) {
  const { data, loading } = useApi('/products', { limit: 4, ...params });
  return (
    <section className={`py-14 ${bg || ''}`}>
      <div className="container-x">
        <div className="mb-8 flex items-end justify-between">
          <div><h2 className="section-title">{title}</h2>{sub && <p className="mt-1 text-sm text-cocoa">{sub}</p>}</div>
          <Link to={to} className="text-sm font-medium text-caramel hover:underline">View all →</Link>
        </div>
        {loading ? <Loader /> : <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">{data?.items.map((p) => <ProductCard key={p._id} product={p} />)}</div>}
      </div>
    </section>
  );
}

export default function Home() {
  useSEO('ChocoDelight – Premium Chocolates Online | Discover the Taste of Happiness', 'Buy handmade, imported and customized chocolates, truffles, gift boxes and hampers online.');
  const cats = useApi('/categories');
  const banners = useApi('/banners');
  const reviews = useApi('/reviews/testimonials');
  const testimonials = reviews.data?.length ? reviews.data : FALLBACK_TESTIMONIALS;
  const topBanner = banners.data?.find((b) => b.position === 'home-top');
  const midBanner = banners.data?.find((b) => b.position === 'home-middle');

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-choco via-[#4e342e] to-cocoa text-cream">
        <div className="container-x grid items-center gap-10 py-16 md:grid-cols-2 lg:py-24">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <span className="badge bg-caramel/20 text-caramel">Premium Handcrafted Chocolates</span>
            <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">Discover the Taste of Happiness</h1>
            <p className="mt-4 max-w-md text-cream/80">From silky truffles to luxurious gift hampers — every bite is made with the finest cocoa and a lot of love.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/shop" className="btn-gold">Shop Now</Link>
              <a href="#categories" className="btn border border-cream text-cream hover:bg-cream hover:text-choco">Explore Collection</a>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }} className="relative">
            <div className="absolute -inset-4 rounded-full bg-caramel/20 blur-3xl" />
            <ProductImage src={HERO} alt="Premium chocolates" className="relative mx-auto aspect-square w-full max-w-md rounded-3xl object-cover shadow-2xl" />
          </motion.div>
        </div>
      </section>

      {topBanner && (
        <Link to={topBanner.link} className="block bg-caramel py-3 text-center text-sm font-medium text-white hover:bg-[#b08848]">
          🎉 {topBanner.title} — <span className="underline">{topBanner.buttonText}</span> {topBanner.subtitle && <span className="hidden sm:inline">· {topBanner.subtitle}</span>}
        </Link>
      )}

      {/* Categories */}
      <section id="categories" className="py-14">
        <div className="container-x">
          <h2 className="section-title text-center">Chocolate Categories</h2>
          <p className="mx-auto mt-2 max-w-md text-center text-sm text-cocoa">Find your perfect indulgence</p>
          {cats.loading ? <Loader /> : (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {cats.data?.map((c) => (
                <Link key={c._id} to={`/shop?category=${c.slug}`} className="group relative overflow-hidden rounded-xl">
                  <ProductImage src={c.image?.url} alt={c.name} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-choco/90 to-transparent p-3"><span className="font-display text-sm font-semibold text-white sm:text-base">{c.name}</span></div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <Section title="Featured Chocolates" sub="Hand-picked favourites" to="/shop?featured=true" params={{ featured: 'true' }} bg="bg-white" />
      <Section title="Best Sellers" sub="Loved by thousands" to="/shop?bestseller=true" params={{ bestseller: 'true' }} />
      <Section title="New Arrivals" sub="Fresh from our kitchen" to="/shop?newArrival=true" params={{ newArrival: 'true' }} bg="bg-white" />

      {/* Offers */}
      <section className="py-14">
        <div className="container-x">
          <div className="mb-8 rounded-2xl bg-gradient-to-r from-caramel to-[#e0b97a] p-8 text-center text-white">
            <h2 className="text-3xl font-bold">Special Offers & Discounts</h2>
            <p className="mt-2 text-sm">Use <b>WELCOME10</b> for 10% off · <b>FLAT100</b> for ₹100 off above ₹999 · <b>LOVE20</b> for 20% off</p>
          </div>
          <OfferGrid />
        </div>
      </section>

      {/* Collections */}
      <section className="bg-white py-14">
        <div className="container-x">
          <h2 className="section-title text-center">Gifts for Every Occasion</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
            {COLLECTIONS.map((c) => (
              <Link key={c.key} to={`/shop?collection=${c.key}`} className="rounded-xl bg-cream p-6 text-center transition hover:-translate-y-1 hover:shadow-lg">
                <div className="text-4xl">{c.emoji}</div><div className="mt-2 font-display font-semibold">{c.label}</div>
              </Link>
            ))}
          </div>
          {midBanner && (
            <Link to={midBanner.link} className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl bg-choco p-8 text-cream sm:flex-row">
              <div><h3 className="text-2xl font-bold">{midBanner.title}</h3><p className="text-sm text-cream/80">{midBanner.subtitle}</p></div>
              <span className="btn-gold">{midBanner.buttonText}</span>
            </Link>
          )}
        </div>
      </section>

      {/* Brand story */}
      <section className="py-16">
        <div className="container-x grid items-center gap-10 md:grid-cols-2">
          <ProductImage src="https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=900&q=70" alt="Our story" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-lg" />
          <div>
            <span className="text-sm font-medium uppercase tracking-widest text-caramel">Our Story</span>
            <h2 className="section-title mt-2">Crafted with Passion, Served with Love</h2>
            <p className="mt-4 text-cocoa">ChocoDelight began in a tiny kitchen with a simple belief: chocolate should be an experience. We source ethically grown cocoa, roast and conche in small batches, and finish every piece by hand.</p>
            <p className="mt-3 text-cocoa">Whether it's a birthday surprise, a wedding favour or a corporate gift, we make moments sweeter.</p>
            <Link to="/about" className="btn-primary mt-6">Read More</Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-14">
        <div className="container-x">
          <h2 className="section-title text-center">What Our Customers Say</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {testimonials.slice(0, 3).map((t) => (
              <div key={t._id} className="card p-6">
                <FaQuoteLeft className="text-caramel" />
                <p className="mt-3 text-sm text-cocoa">{t.comment}</p>
                <div className="mt-4 flex items-center justify-between"><b className="text-sm">{t.user?.name}</b><Rating value={t.rating} /></div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Newsletter />
    </>
  );
}

function OfferGrid() {
  const { data, loading } = useApi('/products', { limit: 4, onOffer: 'true', sort: 'popular' });
  if (loading) return <Loader />;
  return <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">{data?.items.map((p) => <ProductCard key={p._id} product={p} />)}</div>;
}
