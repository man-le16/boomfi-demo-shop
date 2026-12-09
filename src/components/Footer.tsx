import Link from "next/link";
import { COLLECTIONS } from "@/catalog";
import { ShirtIcon } from "./Icons";
import { wrap } from "./ui";

const footLink = "block py-1 hover:text-white";

export function Footer() {
  return (
    <footer className="mt-10 bg-ink py-11 text-[#c9c9d8]">
      <div className={`${wrap} grid grid-cols-2 gap-8 lg:grid-cols-[1.5fr_1fr_1fr_1fr]`}>
        <div>
          <div className="mb-2.5 flex items-center gap-2.5 text-xl font-extrabold text-white">
            <ShirtIcon width={30} height={30} strokeWidth={1.6} />
            <span>TeeStore</span>
          </div>
          <p className="text-[#9a9ab0]">A fictional shop built to demo BoomFi checkout sessions. Nothing here ships.</p>
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">Shop</h4>
          {COLLECTIONS.map((c) => (
            <Link key={c} href={`/shop?collection=${encodeURIComponent(c)}`} className={footLink}>
              {c}
            </Link>
          ))}
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">Help</h4>
          <Link href="/about" className={footLink}>About</Link>
          <Link href="/contact" className={footLink}>Contact</Link>
          <Link href="/cart" className={footLink}>Cart</Link>
          <Link href="/orders" className={footLink}>My orders</Link>
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">Payments</h4>
          <p className="text-[#9a9ab0]">Secure checkout powered by BoomFi.</p>
        </div>
      </div>
    </footer>
  );
}
