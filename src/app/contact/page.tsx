import { section, wrap } from "@/components/ui";

export default function Contact() {
  return (
    <div className={`${wrap} ${section} max-w-[720px] space-y-4`}>
      <h1 className="text-4xl font-extrabold tracking-tight">Contact</h1>
      <p>This is a demo, so there is nobody to write to. If the flow breaks for you, tell whoever shared this link.</p>
    </div>
  );
}
