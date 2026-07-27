import { PageHeader } from "@/components/admin/page-header";
import { FeedbackManager } from "@/components/feedback/feedback-manager";
import { readFeedbackList } from "@/lib/feedback";

export const metadata = { title: "Feedback" };

export default async function FeedbackAdminPage() {
  const items = await readFeedbackList();

  return (
    <div className="space-y-6" data-feedback-id="feedback-admin-list">
      <PageHeader
        title="Website Feedback"
      />
      <FeedbackManager initialItems={items} />
    </div>
  );
}
