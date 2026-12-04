import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Clipboard,
  Download,
  MessageSquareText,
  Search,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useWorkspace, DEMO_TODAY } from "@/lib/curriculum/workspace-store";
import { useAdminStore } from "@/lib/curriculum/admin-store";
import {
  activityFor,
  currentReadStreak,
  formatShortDate,
  getGroupMembers,
  isPresent,
  mondayFor,
  readingDatesForWeek,
  weeklySummary,
  type PaceMember,
} from "@/lib/curriculum/member-activity";
import { PageTitle } from "./library";

export function MemberRoster() {
  const { groupId, tasks, activeBooks } = useWorkspace();
  const { books } = useAdminStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<PaceMember | null>(null);
  const [contacted, setContacted] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const members = getGroupMembers(groupId);
  const dates = readingDatesForWeek(mondayFor(DEMO_TODAY));
  const book = books.find((item) => item.id === (activeBooks[groupId] ?? books[0]?.id));
  const rows = useMemo(
    () =>
      members.map((member) => ({
        member,
        summary: weeklySummary(member, dates),
        streak: currentReadStreak(member),
      })),
    [members, dates],
  );
  const filtered = rows.filter(
    ({ member, summary }) =>
      member.name.toLowerCase().includes(query.toLowerCase()) &&
      (filter === "all" ||
        (filter === "attention" ? summary.percent < 75 : summary.percent === 100)),
  );
  const recentDates = [...dates].filter((date) => date <= DEMO_TODAY).reverse();

  async function copyFollowUp(member: PaceMember) {
    await navigator.clipboard.writeText(
      `Assalamu alaikum ${member.name.split(" ")[0]}, I’m checking in about this week’s reading. Is there anything you need to help you rejoin the group?`,
    );
    setCopied(true);
  }

  return (
    <>
      <PageTitle
        eyebrow="MY ASSIGNED MEMBERS"
        title="Member activity"
        action={
          <Button asChild variant="outline">
            <Link to="/pace-workspace/attendance">
              <Download />
              Weekly report
            </Link>
          </Button>
        }
      />
      <div className="mb-6 grid grid-cols-3 gap-4 border-y border-border py-5">
        <div>
          <p className="text-xs text-muted-foreground">Assigned members</p>
          <p className="mt-2 text-2xl font-semibold">{members.length}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">All reflections</p>
          <p className="mt-2 text-2xl font-semibold">
            {rows.filter((row) => row.summary.percent === 100).length}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Need follow-up</p>
          <p className="mt-2 text-2xl font-semibold">
            {rows.filter((row) => row.summary.percent < 75).length}
          </p>
        </div>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            aria-label="Search members"
            placeholder="Search a member…"
            className="pl-9"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger aria-label="Filter members" className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All members</SelectItem>
            <SelectItem value="attention">Needs follow-up</SelectItem>
            <SelectItem value="active">All reflections this week</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="divide-y divide-border border-y border-border">
        {filtered.map(({ member, summary, streak }) => (
          <button
            key={member.id}
            className="flex w-full items-center gap-3 py-4 text-left"
            onClick={() => {
              setSelected(member);
              setCopied(false);
            }}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-container text-xs font-semibold">
              {member.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{member.name}</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {summary.present}/{summary.possible} reflections · {streak} day read streak
              </span>
            </span>
            <span className="hidden text-right sm:block">
              <span className="block text-sm font-semibold">{summary.percent}%</span>
              <span className="text-xs text-muted-foreground">
                {member.bookCheckScore === null
                  ? "Book check pending"
                  : `Book check ${member.bookCheckScore}%`}
              </span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
          </button>
        ))}
      </div>
      {!filtered.length && (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No members match this search.
        </p>
      )}
      <p className="mt-5 text-xs text-muted-foreground">
        This roster contains only members assigned to this pace admin. Names and activity are sample
        data.
      </p>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        {selected && (
          <DialogContent className="max-h-[90dvh] max-w-xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selected.name}</DialogTitle>
              <DialogDescription>
                Assigned member · Joined {formatShortDate(selected.joinedDate)}
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-3 gap-3 border-y border-border py-5">
              {(() => {
                const summary = weeklySummary(selected, dates);
                return (
                  <>
                    <div>
                      <p className="text-xs text-muted-foreground">Attendance</p>
                      <p className="mt-2 text-2xl font-semibold">{summary.percent}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Read streak</p>
                      <p className="mt-2 text-2xl font-semibold">{currentReadStreak(selected)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Book check</p>
                      <p className="mt-2 text-2xl font-semibold">
                        {selected.bookCheckScore === null ? "—" : `${selected.bookCheckScore}%`}
                      </p>
                    </div>
                  </>
                );
              })()}
            </div>
            <div>
              <h3 className="text-sm font-semibold">Reading journey</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {book?.title} ·{" "}
                {
                  tasks.filter((task) => task.groupId === groupId && task.status === "published")
                    .length
                }{" "}
                group readings published
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold">Recent activity</h3>
              <div className="mt-2 divide-y divide-border border-y border-border">
                {recentDates.map((date) => (
                  <div key={date} className="flex items-center justify-between py-3 text-sm">
                    <span>{formatShortDate(date)}</span>
                    <span className="flex items-center gap-2 text-xs">
                      {isPresent(activityFor(selected, date)) ? (
                        <Check className="size-4 text-success-foreground" />
                      ) : (
                        <UserRound className="size-4 text-muted-foreground" />
                      )}
                      {activityFor(selected, date).reflection
                        ? "Reflection submitted"
                        : activityFor(selected, date).read
                          ? "Marked read"
                          : "No activity"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold">Latest reflection</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                “{selected.reflectionExcerpt}”
              </p>
            </div>
            <div className="border-t border-border pt-4">
              <p className="text-xs text-muted-foreground">Sample contact · {selected.phone}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => copyFollowUp(selected)}>
                  {copied ? <Check /> : <Clipboard />}
                  {copied ? "Message copied" : "Copy follow-up message"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() =>
                    setContacted((items) =>
                      items.includes(selected.id) ? items : [...items, selected.id],
                    )
                  }
                >
                  <MessageSquareText />
                  {contacted.includes(selected.id) ? "Contact noted" : "Note outreach"}
                </Button>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
