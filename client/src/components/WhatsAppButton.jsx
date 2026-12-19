import { FaWhatsapp } from 'react-icons/fa';
export default function WhatsAppButton() {
  const n = import.meta.env.VITE_WHATSAPP_NUMBER || '919999999999';
  return (
    <a href={`https://wa.me/${n}?text=${encodeURIComponent('Hi ChocoDelight! I need help with an order.')}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 rounded-full bg-green-500 p-3.5 text-white shadow-lg transition hover:scale-110"><FaWhatsapp size={28} /></a>
  );
}
