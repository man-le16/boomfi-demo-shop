import { CartView } from "@/components/CartView";

export default async function CartPage({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  return <CartView cancelled={Boolean((await searchParams).cancelled)} />;
}
