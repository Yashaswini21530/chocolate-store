import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';
export default function Footer() {
  const social = [[FaFacebookF, 'https://facebook.com'], [FaInstagram, 'https://instagram.com'], [FaTwitter, 'https://twitter.com'], [FaYoutube, 'https://youtube.com']];
  return (
    <footer className="bg-choco text-cream/90">
      <div className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="font-display text-2xl text-white">🍫 ChocoDelight</h3>
          <p className="mt-3 text-sm text-cream/70">Handcrafted and imported chocolates, made to turn every moment into a celebration.</p>
          <div className="mt-4 flex gap-3">{social.map(([I, href], i) => <a key={i} href={href} target="_blank" rel="noreferrer" className="rounded-full bg-white/10 p-2.5 hover:bg-caramel"><I /></a>)}</div>
        </div>
        <div><h4 className="mb-3 text-lg text-white">Shop</h4><ul className="space-y-2 text-sm"><li><Link to="/shop">All Chocolates</Link></li><li><Link to="/shop?collection=valentine">Valentine's Collection</Link></li><li><Link to="/shop?collection=birthday">Birthday Gifts</Link></li><li><Link to="/shop?collection=corporate">Corporate Gifting</Link></li></ul></div>
        <div><h4 className="mb-3 text-lg text-white">Help</h4><ul className="space-y-2 text-sm"><li><Link to="/track-order">Track Order</Link></li><li><Link to="/faq">FAQ</Link></li><li><Link to="/shipping-policy">Shipping Policy</Link></li><li><Link to="/return-policy">Returns & Refunds</Link></li><li><Link to="/privacy-policy">Privacy Policy</Link></li><li><Link to="/terms">Terms & Conditions</Link></li></ul></div>
        <div><h4 className="mb-3 text-lg text-white">Contact</h4><ul className="space-y-2 text-sm"><li className="flex gap-2"><FaMapMarkerAlt className="mt-1 shrink-0" /> 12 Cocoa Street, Bengaluru, Karnataka 560001</li><li className="flex gap-2"><FaPhoneAlt className="mt-1" /> +91 99999 99999</li><li className="flex gap-2"><FaEnvelope className="mt-1" /> hello@chocodelight.com</li></ul></div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-cream/60">© {new Date().getFullYear()} ChocoDelight. All rights reserved.</div>
    </footer>
  );
}
