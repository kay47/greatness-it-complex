import Link from "next/link";
import type { Announcement } from "@/lib/types";

export function AnnouncementBar({ announcement }: { announcement: Announcement }) {
  const { visible, text, href } = announcement;
  if (!visible || !text) return null;
  return (
    <div className="bg-navy-deep px-4 py-1.5 text-center text-xs font-medium text-white">
      {href ? (
        <Link href={href} className="underline-offset-4 hover:underline">
          {text}
        </Link>
      ) : (
        text
      )}
    </div>
  );
}
