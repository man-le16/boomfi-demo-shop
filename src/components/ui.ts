// Shared class strings. Tailwind finds these because they appear whole in source.
export const wrap = "mx-auto w-[min(1240px,calc(100%-48px))]";

const btn =
  "inline-flex items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-brand px-[18px] py-[11px] font-semibold transition active:translate-y-px disabled:cursor-wait disabled:opacity-60";
export const btnPrimary = `${btn} bg-brand text-white hover:bg-brand-dark`;
export const btnOutline = `${btn} bg-white text-brand hover:bg-brand-soft`;
export const btnLg = "!px-6 !py-3.5 text-base";
export const btnBlock = "flex w-full";

export const notice = "my-3.5 rounded-[10px] border border-line bg-soft px-4 py-3";
export const noticeError = "my-3.5 break-words rounded-[10px] border border-red-300 bg-red-50 px-4 py-3 text-red-900";
export const panel = "rounded-2xl border border-line bg-white p-[22px]";
export const section = "py-11";
export const sectionHead = "mb-6 flex items-end justify-between gap-5";
export const h2 = "text-[2rem] font-extrabold tracking-tight";
export const grid4 = "grid grid-cols-1 gap-[22px] min-[561px]:grid-cols-2 min-[1001px]:grid-cols-4";
export const stepperBtn = "h-10 w-10 text-xl";
