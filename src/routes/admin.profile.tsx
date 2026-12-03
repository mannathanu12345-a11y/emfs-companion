import { createFileRoute } from '@tanstack/react-router';
import { PageTitle } from '@/components/workspace/library';
import { WorkspaceSwitch } from '@/components/workspace/shell';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/admin/profile')({
  head: () => headMeta('Profile and workspace preview', 'Switch between Super Admin, Batch Admin and Pace Admin sample workspaces.'),
  component: ProfilePage,
});

function ProfilePage() {
  return <><PageTitle title="Profile" eyebrow="SAMPLE ACCOUNT" /><section className="max-w-md border-y border-border py-6"><h2 className="font-semibold">Muhammed Ahmed</h2><p className="mt-1 text-sm text-muted-foreground">Program administrator</p><div className="mt-6"><p className="mb-2 text-sm font-medium">Preview workspace</p><WorkspaceSwitch /><p className="mt-3 text-xs text-muted-foreground">Switching roles opens the matching sample workspace.</p></div></section></>;
}
