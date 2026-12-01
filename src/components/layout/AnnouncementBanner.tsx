"use client";

import { ANNOUNCEMENT_STORAGE_KEY } from "@/lib/announcement";
import { createPersistentStore, usePersistentStore } from "@/lib/persistentStore";

const announcementStore = createPersistentStore<boolean>({
  key: ANNOUNCEMENT_STORAGE_KEY,
  fallback: false,
  parse: (value) => (typeof value === "boolean" ? value : value === "true" ? true : undefined),
});

export function AnnouncementBanner() {
  const dismissed = usePersistentStore(announcementStore);

  if (dismissed) return null;

  return (
    <div
      data-announcement-banner
      data-site-header-offset
      className="fixed inset-x-0 top-0 z-[55] flex h-[var(--announcement-height)] items-center justify-center bg-[#183247] px-12 text-center text-[0.84rem] font-semibold leading-tight text-white shadow-sm md:text-[1.05rem]"
    >
      <p>
        <span className="md:hidden">
          The Christmas season is here!
          <br />
          Shop now &amp; have a very Merry Christmas!
        </span>
        <span className="hidden md:inline">
          The Christmas season is here! Shop now for everyone on your list &amp; have a very Merry Christmas!
        </span>
      </p>
      <button
        type="button"
        aria-label="Dismiss announcement"
        className="absolute right-2 top-1/2 flex min-h-9 min-w-9 -translate-y-1/2 items-center justify-center rounded-full text-xl leading-none text-white transition hover:bg-white/15 focus-visible:outline-white md:right-4"
        onClick={() => {
          announcementStore.set(true);
          document.documentElement.dataset.announcement = "dismissed";
        }}
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}
