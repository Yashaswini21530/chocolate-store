export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
export const dateFmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export const dateTime = (d) => new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
export const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800', processing: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-purple-100 text-purple-800', delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800',
  paid: 'bg-green-100 text-green-800', failed: 'bg-red-100 text-red-800', refunded: 'bg-gray-200 text-gray-700',
};
export const COLLECTIONS = [
  { key: 'valentine', label: "Valentine's Day", emoji: '💝' },
  { key: 'birthday', label: 'Birthday Gifts', emoji: '🎂' },
  { key: 'anniversary', label: 'Anniversary Gifts', emoji: '💍' },
  { key: 'corporate', label: 'Corporate Gifting', emoji: '🏢' },
  { key: 'festival', label: 'Festival & Seasonal', emoji: '🪔' },
];
export const unitPrice = (p, weight) => {
  const opt = weight && p.weightOptions?.find((w) => w.grams === Number(weight));
  return opt ? opt.price : p.finalPrice ?? (p.discountPrice > 0 ? p.discountPrice : p.price);
};
