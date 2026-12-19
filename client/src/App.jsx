import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute, { AdminRoute } from './components/ProtectedRoute';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import MyOrders from './pages/MyOrders';
import OrderDetails from './pages/OrderDetails';
import TrackOrder from './pages/TrackOrder';
import Wishlist from './pages/Wishlist';
import About from './pages/About';
import Contact from './pages/Contact';
import FAQ from './pages/FAQ';
import Policy from './pages/Policy';
import NotFound from './pages/NotFound';
import AdminLogin from './pages/admin/AdminLogin';
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import ProductForm from './pages/admin/ProductForm';
import Categories from './pages/admin/Categories';
import AdminOrders from './pages/admin/Orders';
import AdminOrderDetail from './pages/admin/OrderDetail';
import Customers, { CustomerDetail } from './pages/admin/Customers';
import Coupons from './pages/admin/Coupons';
import Banners from './pages/admin/Banners';
import Admins from './pages/admin/Admins';
import Subscribers from './pages/admin/Subscribers';

const P = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>;
const A = ({ perm, children }) => <AdminRoute perm={perm}>{children}</AdminRoute>;

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:slug" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<P><Checkout /></P>} />
        <Route path="/order-success/:id" element={<P><OrderSuccess /></P>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/profile" element={<P><Profile /></P>} />
        <Route path="/orders" element={<P><MyOrders /></P>} />
        <Route path="/orders/:id" element={<P><OrderDetails /></P>} />
        <Route path="/track-order" element={<P><TrackOrder /></P>} />
        <Route path="/track/:orderNumber" element={<P><OrderDetails byNumber /></P>} />
        <Route path="/wishlist" element={<P><Wishlist /></P>} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/privacy-policy" element={<Policy type="privacy" />} />
        <Route path="/terms" element={<Policy type="terms" />} />
        <Route path="/shipping-policy" element={<Policy type="shipping" />} />
        <Route path="/return-policy" element={<Policy type="returns" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<A><AdminLayout /></A>}>
        <Route index element={<A perm="dashboard"><Dashboard /></A>} />
        <Route path="products" element={<A perm="products"><AdminProducts /></A>} />
        <Route path="products/:id" element={<A perm="products"><ProductForm /></A>} />
        <Route path="categories" element={<A perm="categories"><Categories /></A>} />
        <Route path="orders" element={<A perm="orders"><AdminOrders /></A>} />
        <Route path="orders/:id" element={<A perm="orders"><AdminOrderDetail /></A>} />
        <Route path="customers" element={<A perm="customers"><Customers /></A>} />
        <Route path="customers/:id" element={<A perm="customers"><CustomerDetail /></A>} />
        <Route path="coupons" element={<A perm="coupons"><Coupons /></A>} />
        <Route path="banners" element={<A perm="banners"><Banners /></A>} />
        <Route path="newsletter" element={<A perm="newsletter"><Subscribers /></A>} />
        <Route path="admins" element={<A perm="admins"><Admins /></A>} />
      </Route>
    </Routes>
  );
}
