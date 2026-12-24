"use client";

import dynamic from "next/dynamic";

// "This week" depends on the parent's clock and language, so the server cannot draw it.
export default dynamic(() => import("@/components/app/WeekDashboard").then((m) => m.WeekDashboard), { ssr: false });
