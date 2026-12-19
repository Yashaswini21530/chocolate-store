export default function Loader({ full }) {
  return (
    <div className={`flex items-center justify-center ${full ? 'min-h-[60vh]' : 'py-12'}`}>
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-caramel/30 border-t-choco" />
    </div>
  );
}
export const Empty = ({ icon = '🍫', title, text, children }) => (
  <div className="py-16 text-center">
    <div className="text-5xl">{icon}</div>
    <h3 className="mt-3 text-xl">{title}</h3>
    {text && <p className="mt-1 text-sm text-cocoa">{text}</p>}
    <div className="mt-4">{children}</div>
  </div>
);
