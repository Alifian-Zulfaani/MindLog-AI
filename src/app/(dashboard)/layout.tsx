import { BottomNav } from "@/components/shared/BottomNav";
import { TopNav } from "@/components/shared/TopNav";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  const fullName =
    typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name.trim() : "";

  return (
    <div className="min-h-screen bg-slate-100/70 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-lg min-h-screen bg-gray-50/70 dark:bg-background relative shadow-2xl shadow-slate-200/60 dark:shadow-none border-x border-slate-100 dark:border-border flex flex-col">
        <TopNav email={user?.email} fullName={fullName} />
        <div className="flex-1 flex flex-col pb-24">
          {children}
        </div>
        <BottomNav />
      </div>
    </div>
  );
}
