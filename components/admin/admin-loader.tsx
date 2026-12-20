"use client";

import dynamic from "next/dynamic";

// The admin only makes sense in a browser, so nothing is rendered ahead of time.
export const AdminLoader = dynamic(() => import("./admin-app").then((m) => m.AdminApp), {
  ssr: false,
  loading: () => <p className="p-10 text-center text-muted">Opening admin</p>,
});
