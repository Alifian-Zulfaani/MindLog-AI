import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { ChatInterface } from "@/components/features/ChatInterface";

export default async function ChatPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <ChatInterface userId={user.id} />;
}
