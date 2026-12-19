import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa';
export default function Rating({ value = 0, count, size = 14 }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-caramel">
      {[1, 2, 3, 4, 5].map((n) => (value >= n ? <FaStar key={n} size={size} /> : value >= n - 0.5 ? <FaStarHalfAlt key={n} size={size} /> : <FaRegStar key={n} size={size} />))}
      {count !== undefined && <span className="ml-1 text-xs text-cocoa">({count})</span>}
    </span>
  );
}
