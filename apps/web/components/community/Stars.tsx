import { Icon } from "../Icon";

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="cm-stars" role="img" aria-label={`${value.toFixed(1).replace(".0", "")} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= Math.round(value) ? "on" : ""}><Icon n="star" size={size} filled /></span>)}
    </span>
  );
}
