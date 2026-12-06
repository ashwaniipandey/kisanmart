"use client";

import { useLanguage } from "@/context/LanguageContext";
import { LIVE_MARKET_TICKER_ITEMS } from "@/lib/market-ticker-data";

export default function LiveMarketTicker() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const renderTrack = (keyPrefix: string) => (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {LIVE_MARKET_TICKER_ITEMS.map((item) => (
        <span
          key={`${keyPrefix}-${item.id}`}
          className="inline-flex items-center gap-2 whitespace-nowrap"
        >
          <span>{item.emoji}</span>
          <span>{isHi ? item.hiText : item.enText}</span>
          {item.delta && (
            <span
              className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                item.direction === "up"
                  ? "bg-emerald-500/20 text-[#34D399]"
                  : "bg-rose-500/20 text-[#F87171]"
              }`}
            >
              {item.delta}
            </span>
          )}
          <span className="ml-4 text-[#4D7055]/60">•</span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      aria-label="Live mandi rates and government schemes ticker"
      className="group relative w-full overflow-hidden border-b border-[#253929] bg-[#152317] py-1.5 text-xs font-medium text-[#DCE7DF] dark:bg-[#080E09] dark:text-[#C5D6C9]"
    >
      <div className="kisan-ticker-track flex w-max items-center group-hover:[animation-play-state:paused]">
        {renderTrack("a")}
        {renderTrack("b")}
      </div>
    </div>
  );
}
