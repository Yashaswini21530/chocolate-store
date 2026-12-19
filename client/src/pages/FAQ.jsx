import { useState } from 'react';
import useSEO from '../hooks/useSEO';
const FAQS = [
  ['How long does delivery take?', 'Most orders are delivered in 2–5 business days depending on your location.'],
  ['Can I track my order?', 'Yes. Go to My Orders or the Track Order page and enter your order number.'],
  ['Do you offer Cash on Delivery?', 'Yes, COD is available on all orders. Online payments are via Razorpay (UPI, cards, net banking).'],
  ['How should I store chocolates?', 'Keep them in a cool, dry place between 15–20°C, away from sunlight.'],
  ['Can I customize a gift box?', 'Yes! Browse our Customized Chocolates category or contact us for corporate orders.'],
  ['What is your return policy?', 'Because chocolate is perishable, we accept returns only for damaged or incorrect items reported within 48 hours.'],
];
export default function FAQ() {
  useSEO('FAQ | ChocoDelight');
  const [open, setOpen] = useState(0);
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="text-center text-4xl font-bold">Frequently Asked Questions</h1>
      <div className="mt-8 space-y-3">
        {FAQS.map(([q, a], i) => (
          <div key={q} className="card">
            <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between p-4 text-left font-medium">{q}<span>{open === i ? '−' : '+'}</span></button>
            {open === i && <p className="px-4 pb-4 text-sm text-cocoa">{a}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
