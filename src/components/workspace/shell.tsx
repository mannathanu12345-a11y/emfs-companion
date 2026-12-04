import { Link, Outlet, useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  LayoutDashboard,
  Layers3,
  ListChecks,
  PenLine,
  History,
  UserCircle,
  Users,
  Library,
  Route,
  ClipboardCheck,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWorkspace } from "@/lib/curriculum/workspace-store";
import { useAdminStore } from "@/lib/curriculum/admin-store";
import type { WorkspaceRole } from "@/lib/curriculum/workspace-rules";
const roles = {
  super_admin: "Super admin",
  batch_admin: "Batch admin",
  pace_admin: "Pace admin",
  member: "Member",
};
const navs = {
  super_admin: [
    { to: "/admin", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/batches", label: "Batches", icon: Layers3 },
    { to: "/admin/catalog", label: "Book catalog", icon: Library },
    { to: "/admin/tasks", label: "Search task bank", icon: ListChecks },
    { to: "/admin/profile", label: "Profile", icon: UserCircle },
  ],
  batch_admin: [
    { to: "/batch-workspace", label: "Overview", icon: LayoutDashboard },
    { to: "/batch-workspace/books", label: "Catalog", icon: Library },
    { to: "/batch-workspace/groups", label: "Pace groups", icon: Users },
  ],
  pace_admin: [
    { to: "/pace-workspace", label: "Overview", icon: LayoutDashboard },
    { to: "/pace-workspace/compose", label: "Daily task", icon: PenLine },
    { to: "/pace-workspace/members", label: "Members", icon: Users },
    { to: "/pace-workspace/attendance", label: "Weekly attendance", icon: ClipboardCheck },
    { to: "/pace-workspace/progress", label: "Group progress", icon: ChartNoAxesColumnIncreasing },
    { to: "/pace-workspace/books", label: "Books", icon: Library },
    { to: "/pace-workspace/roadmap", label: "Roadmap", icon: Route },
    { to: "/pace-workspace/history", label: "Task history", icon: History },
  ],
  member: [],
} as const;
export function WorkspaceSwitch() {
  const { role, setRole } = useWorkspace();
  const navigate = useNavigate();
  return (
    <Select
      value={role}
      onValueChange={(value) => {
        if (value !== "super_admin" && value !== "batch_admin" && value !== "pace_admin") return;
        setRole(value);
        void navigate({
          to:
            value === "super_admin"
              ? "/admin"
              : value === "batch_admin"
                ? "/batch-workspace"
                : "/pace-workspace",
        });
      }}
    >
      <SelectTrigger aria-label="Switch workspace" className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {(["super_admin", "batch_admin", "pace_admin"] as const).map((r) => (
          <SelectItem key={r} value={r}>
            {roles[r]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export function WorkspaceShell({ kind }: { kind: WorkspaceRole }) {
  const { batchId, setBatchId, groupId, setGroupId, role } = useWorkspace();
  const { batches, groups } = useAdminStore();
  const batch = batches.find((b) => b.id === batchId);
  const group = groups.find((g) => g.id === groupId);
  return (
    <div className="min-h-screen bg-background md:flex">
      <aside className="border-b border-border bg-surface md:fixed md:inset-y-0 md:w-60 md:border-r md:border-b-0">
        <div className="p-4 md:p-5">
          <Link to="/admin" className="flex items-center gap-2 font-semibold">
            <BookOpen className="size-5 text-teal" />
            EMFSC <span className="font-normal text-muted-foreground">Book Shelf</span>
          </Link>
          <div className="mt-5">
            <WorkspaceSwitch />
          </div>
          {kind === "batch_admin" && (
            <Select value={batchId} onValueChange={setBatchId}>
              <SelectTrigger aria-label="Select batch" className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {batches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {kind === "pace_admin" && (
            <Select value={groupId} onValueChange={setGroupId}>
              <SelectTrigger aria-label="Select pace group" className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {groups.map((g) => (
                  <SelectItem key={g.id} value={g.id}>
                    {batches.find((b) => b.id === g.batchId)?.name} · {g.size} pages
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <p className="mt-6 hidden text-[10px] font-semibold uppercase text-muted-foreground md:block">
            Workspace
          </p>
          <nav
            className="mt-3 flex gap-1 overflow-x-auto md:flex-col"
            aria-label="Workspace navigation"
          >
            {navs[kind].map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.label === "Overview" }}
                className="flex shrink-0 items-center gap-2 rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted"
                activeProps={{ className: "bg-accent text-accent-foreground font-semibold" }}
              >
                <n.icon className="size-4" />
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="absolute bottom-6 hidden w-full px-5 md:block">
          <div className="border-t border-border pt-4 text-xs text-muted-foreground">
            Muhammed Ahmed<small className="mt-1 block">Sample account</small>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 md:ml-60">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3 text-xs text-muted-foreground md:px-8">
          <span>
            {roles[kind]} /{" "}
            {kind === "batch_admin"
              ? batch?.name
              : kind === "pace_admin"
                ? group?.name
                : "Program library"}
          </span>
          <span>Demo · Not connected to Telegram</span>
        </header>
        {role !== kind && (
          <p className="mx-5 mt-4 border-l-2 border-gold pl-3 text-xs text-muted-foreground">
            Viewing {roles[kind]}. Use the workspace selector to act in this sample role.
          </p>
        )}
        <div className="mx-auto max-w-6xl px-5 py-7 md:px-8 md:py-9">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
