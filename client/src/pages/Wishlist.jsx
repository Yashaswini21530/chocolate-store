import { Link } from 'react-router-dom';
import useApi from '../hooks/useApi';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import Loader, { Empty } from '../components/Loader';
import useSEO from '../hooks/useSEO';

export default function Wishlist() {
  useSEO('My Wishlist | ChocoDelight');
  const { ids } = useWishlist();
  const { data, loading } = useApi('/wishlist', undefined, [ids.length]);
  if (loading) return <Loader full />;
  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold">My Wishlist</h1>
      {!data?.length ? <Empty icon="💝" title="Your wishlist is empty" text="Tap the heart on any product to save it."><Link to="/shop" className="btn-primary">Browse chocolates</Link></Empty>
        : <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">{data.map((p) => <ProductCard key={p._id} product={p} />)}</div>}
    </div>
  );
}
