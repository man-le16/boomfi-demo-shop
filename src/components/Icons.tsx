import type { ReactNode, SVGProps } from "react";

function Icon({ children, ...props }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

type P = SVGProps<SVGSVGElement>;

export const ShirtIcon = (p: P) => (
  <Icon {...p}>
    <path d="M8.5 3 3 6l2 5 3-1.2V21h8V9.8L19 11l2-5-5.5-3c-.6 1.6-1.9 2.5-3.5 2.5S9.1 4.6 8.5 3z" />
  </Icon>
);
export const SearchIcon = (p: P) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
);
export const UserIcon = (p: P) => (
  <Icon {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
  </Icon>
);
export const CartIcon = (p: P) => (
  <Icon {...p}>
    <path d="M3 4h2.5l2.2 11h10.1l2-8H6.4" />
    <circle cx="9" cy="19.5" r="1.3" />
    <circle cx="17" cy="19.5" r="1.3" />
  </Icon>
);
export const HeartIcon = ({ filled, ...p }: P & { filled?: boolean }) => (
  <Icon {...p} fill={filled ? "currentColor" : "none"}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </Icon>
);
export const ChevronDown = (p: P) => (
  <Icon {...p} width="16" height="16">
    <path d="m6 9 6 6 6-6" />
  </Icon>
);
export const ArrowRight = (p: P) => (
  <Icon {...p} width="18" height="18">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);
export const TruckIcon = (p: P) => (
  <Icon {...p} width="40" height="40">
    <path d="M2 6h12v10H2zM14 9h4l3 3v4h-7z" />
    <circle cx="6.5" cy="17.5" r="1.8" />
    <circle cx="17.5" cy="17.5" r="1.8" />
  </Icon>
);
export const ShieldIcon = (p: P) => (
  <Icon {...p} width="40" height="40">
    <path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.500 7.500-5 7.500-9.500V6z" />
  </Icon>
);
export const BoltIcon = (p: P) => (
  <Icon {...p} width="40" height="40">
    <path d="M13 3 6 13h5l-1 8 8-11h-5z" />
  </Icon>
);
export const ReturnIcon = (p: P) => (
  <Icon {...p} width="40" height="40">
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
  </Icon>
);
export const CheckIcon = (p: P) => (
  <Icon {...p}>
    <path d="m5 12.5 4.500 4.500L19 7.500" />
  </Icon>
);
export const TrashIcon = (p: P) => (
  <Icon {...p} width="18" height="18">
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </Icon>
);
