"use client";

import Link from "next/link";
import { noticeShownOn, type Notice } from "@/lib/notice";
import { useLondonDay } from "@/lib/use-london-day";

/**
 * One line under the header on every page, from data/notice.json. `notice` may still wait for its first
 * day: the HTML has it only if it shows on the build day, then the browser shows and hides it by its dates (same rule as PromoCards).
 */
export default function NoticeBand({ notice, buildDay }: { notice: Notice | null; buildDay: string }) {
  const day = useLondonDay(buildDay);
  if (!noticeShownOn(notice, day)) return null;
  return (
    <div id="notice" role="status" data-notice={notice.code} className="bg-espresso text-cream">
      <p className="mx-auto max-w-6xl px-4 py-2.5 text-center text-sm sm:px-6 lg:px-8">
        {notice.text}
        {notice.link && (
          <>
            {" "}
            <Link href={notice.link} className="underline underline-offset-4">
              Find out more
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
