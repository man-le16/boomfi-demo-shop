"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { COLLECTIONS } from "@/catalog";
import { CartIcon, ChevronDown, SearchIcon, ShirtIcon, UserIcon } from "./Icons";
import { useShop } from "./ShopProvider";
import { wrap } from "./ui";

const navItem = "inline-flex items-center gap-1 border-b-[3px] py-2 font-semibold lg:pb-5 lg:pt-6";

function NavLink({ href, children }: { href: string; children: string }) {
  const path = usePathname();
  const active = href === "/" ? path === "/" : path.startsWith(href);
  return (
    <Link href={href} className={`${navItem} ${active ? "border-brand text-brand" : "border-transparent"}`}>
      {children}
    </Link>
  );
}

export function Header() {
  const { count } = useShop();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const search = (e: FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <div className={`${wrap} flex flex-wrap items-center gap-x-9 gap-y-2 py-2.5 lg:h-[70px] lg:flex-nowrap lg:py-0`}>
        <Link href="/" className="flex items-center gap-2.5 text-[1.85rem] font-extrabold tracking-tight">
          <ShirtIcon width={40} height={40} strokeWidth={1.6} />
          <span>TeeStore</span>
        </Link>
        <nav className="order-3 flex w-full items-center gap-6 lg:order-none lg:w-auto lg:flex-1 lg:gap-9">
          <NavLink href="/">Home</NavLink>
          <NavLink href="/shop">Shop</NavLink>
          <div className="relative" onMouseLeave={() => setOpen(false)}>
            <button className={`${navItem} border-transparent`} onClick={() => setOpen((v) => !v)} onMouseEnter={() => setOpen(true)}>
              Collections <ChevronDown />
            </button>
            {open && (
              <div className="absolute left-[-12px] top-full grid min-w-[190px] rounded-xl border border-line bg-white p-2 shadow-xl">
                {COLLECTIONS.map((c) => (
                  <Link
                    key={c}
                    href={`/shop?collection=${encodeURIComponent(c)}`}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2.5 hover:bg-brand-soft"
                  >
                    {c}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <NavLink href="/about">About</NavLink>
          <NavLink href="/contact">Contact</NavLink>
        </nav>
        <form onSubmit={search} className="flex flex-1 items-center rounded-[10px] border border-line bg-soft px-3 lg:w-80 lg:flex-none">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search T-shirts..."
            aria-label="Search"
            className="h-10 flex-1 bg-transparent outline-none"
          />
          <button aria-label="Search" className="grid place-items-center">
            <SearchIcon width={20} height={20} />
          </button>
        </form>
        <div className="flex items-center gap-[18px]">
          <Link href="/orders" className="grid place-items-center p-1" title="My orders" aria-label="My orders">
            <UserIcon width={26} height={26} />
          </Link>
          <Link href="/cart" className="relative grid place-items-center p-1" aria-label={`Cart, ${count} items`}>
            <CartIcon width={28} height={28} />
            {count > 0 && (
              <span className="absolute -right-2 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
