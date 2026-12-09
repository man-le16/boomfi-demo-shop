import { getEnvStatus } from "@/lib/env";
import { wrap } from "./ui";

export function DemoBanner() {
  const status = getEnvStatus();
  const host = status.ok ? new URL(status.env.apiBase).host : "";
  return (
    <div className="bg-[#1b1038] py-1.5 text-center text-[0.82rem] text-[#d9ccff]">
      <div className={wrap}>
        <strong>Demo shop</strong> · payments go through a BoomFi checkout session{host && <> on <strong>{host}</strong></>}. Use TEST only.
        {!status.ok && <span className="text-amber-300"> · {status.error}</span>}
      </div>
    </div>
  );
}
