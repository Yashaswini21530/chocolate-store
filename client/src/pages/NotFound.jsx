import { Link } from 'react-router-dom';
export default function NotFound() {
  return <div className="container-x py-24 text-center"><div className="text-6xl">🍫</div><h1 className="mt-3 text-4xl font-bold">Page not found</h1><p className="mt-2 text-cocoa">Looks like this chocolate got eaten.</p><Link to="/" className="btn-primary mt-6">Go home</Link></div>;
}
