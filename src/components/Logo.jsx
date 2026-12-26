import { Leaf } from 'lucide-react';

export default function Logo({ onClick }) {
  return (
    <a
      href="/"
      className="logo"
      onClick={(e) => {
        if (onClick) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <span className="logo-icon" aria-hidden="true">
        <Leaf size={20} strokeWidth={2.4} />
      </span>
      <span>LeafCare AI</span>
    </a>
  );
}
