import { section, wrap } from "@/components/ui";

export default function About() {
  return (
    <div className={`${wrap} ${section} max-w-[720px] space-y-4`}>
      <h1 className="text-4xl font-extrabold tracking-tight">About TeeStore</h1>
      <p>
        TeeStore is a fictional T-shirt shop. It exists so you can click through a real BoomFi checkout session: the shop&apos;s server opens the
        session, you pay in the embedded checkout (TEST), and the shop fulfils the order when the session completes.
      </p>
      <p>The T-shirts are mock data and the pictures are drawn in code. Nothing here is for sale and nothing ships.</p>
    </div>
  );
}
