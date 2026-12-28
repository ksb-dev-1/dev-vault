import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard | DevVault",
};

export default function DashboardPage() {
  return <div className="min-h-[calc(100vh-64px)] p-4">Dashboard</div>;
}
