import useSEO from '../hooks/useSEO';
const DOCS = {
  privacy: ['Privacy Policy', [
    ['Information we collect', 'We collect your name, email, phone number, delivery addresses and order history to process orders and improve our service.'],
    ['How we use it', 'Your data is used to fulfil orders, send order updates, and (if you subscribe) share offers. We never sell your personal data.'],
    ['Payments', 'Online payments are processed by Razorpay. We do not store your card details.'],
    ['Your rights', 'You can update or delete your account data by contacting hello@chocodelight.com.']]],
  terms: ['Terms & Conditions', [
    ['Using our site', 'By placing an order you confirm that the information you provide is accurate.'],
    ['Pricing', 'Prices are in INR and include applicable taxes. We may correct pricing errors and will notify you before shipping.'],
    ['Orders', 'We may cancel an order if an item is out of stock or if we cannot verify payment.']]],
  shipping: ['Shipping Policy', [
    ['Delivery time', 'Orders are dispatched within 1–2 business days and delivered in 2–5 business days.'],
    ['Charges', 'Delivery is free on orders above ₹999. A flat fee applies on smaller orders.'],
    ['Weather care', 'In hot weather we use insulated packaging to protect your chocolates.']]],
  returns: ['Return & Refund Policy', [
    ['Eligibility', 'Chocolates are perishable. We accept returns only for damaged, melted or incorrect items reported within 48 hours of delivery with photos.'],
    ['Refunds', 'Approved refunds for online payments are returned to the original payment method within 5–7 business days.'],
    ['Cancellations', 'Orders can be cancelled before they are shipped from your Orders page.']]],
};
export default function Policy({ type }) {
  const [title, sections] = DOCS[type];
  useSEO(`${title} | ChocoDelight`);
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="text-4xl font-bold">{title}</h1>
      <div className="mt-6 space-y-5">{sections.map(([h, t]) => <div key={h}><h3 className="text-xl">{h}</h3><p className="mt-1 text-sm text-cocoa">{t}</p></div>)}</div>
    </div>
  );
}
