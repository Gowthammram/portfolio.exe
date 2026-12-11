import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getDraftPortfolioContent } from "@/lib/content/repository";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";

export default async function AdminHomePage() {
  const { user, supabase } = await requireAdminOrRedirect();
  const draftData = await getDraftPortfolioContent(supabase);

  return (
    <AdminDashboard
      adminEmail={user.email ?? "admin"}
      initialData={draftData}
    />
  );
}
