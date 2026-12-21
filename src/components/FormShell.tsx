"use client";

import dynamic from "next/dynamic";

const WorkloadForm = dynamic(() => import("./WorkloadForm"), {
  ssr: false,
  loading: () => <p className="text-stone-700">Loading calculator…</p>,
});

export default function FormShell() {
  return <WorkloadForm />;
}