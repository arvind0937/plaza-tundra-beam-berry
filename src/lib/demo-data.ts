import type { TabModel, WindowModel } from "@/lib/model";

export const WINDOWS: WindowModel[] = [
  { id: 1, title: "Work" },
  { id: 2, title: "Personal" },
];

type SeedRow = [title: string, url: string, pinned?: boolean];

const WORK: SeedRow[] = [
  ["Inbox (12) - Gmail", "https://mail.google.com/mail/u/0/#inbox", true],
  ["Calendar - Week of Dec 22", "https://calendar.google.com/calendar/u/0/r/week", true],
  ["feat: group tabs by domain · acme/fold", "https://github.com/acme/fold/pull/842"],
  ["Review notes · acme/fold", "https://gitlab.com/acme/fold/-/merge_requests/18"],
  ["Platform PR 441", "https://bitbucket.org/acme/platform/pull-requests/441"],
  ["Chrome extensions, clearly", "https://www.youtube.com/watch?v=extalk"],
  ["Q1 plan - Google Docs", "https://docs.google.com/document/d/q1plan/edit"],
  ["Issues · acme/fold", "https://github.com/acme/fold/issues"],
  ["#design - Slack", "https://app.slack.com/client/T01/C0DESIGN"],
  ["Priya - review notes - Gmail", "https://mail.google.com/mail/u/0/#inbox/priya"],
  ["Homepage - Figma", "https://www.figma.com/design/homepage"],
  ["FOLD-12 Group labels - Linear", "https://linear.app/acme/issue/FOLD-12"],
  ["Lo-fi mix - YouTube", "https://www.youtube.com/watch?v=lofi"],
  ["Meeting notes - Notion", "https://www.notion.so/acme/Meeting-notes"],
  ["Maya - Slack", "https://app.slack.com/client/T01/D0MAYA"],
  ["Retro - Google Docs", "https://docs.google.com/document/d/retro/edit"],
  ["CI · main - GitHub", "https://github.com/acme/fold/actions"],
  ["How tabGroups works - Stack Overflow", "https://stackoverflow.com/questions/77321/how-tabgroups-works"],
  ["FOLD-4 Sort order - Linear", "https://linear.app/acme/issue/FOLD-4"],
  ["Icon set - Figma", "https://www.figma.com/design/icons"],
  ["Receipts - Gmail", "https://mail.google.com/mail/u/0/#inbox/receipts"],
];

const PERSONAL: SeedRow[] = [
  ["USB-C cable - Amazon", "https://www.amazon.com/s?k=usb-c-cable"],
  ["Tab (interface) - Wikipedia", "https://en.wikipedia.org/wiki/Tab_(interface)"],
  ["Weeknight pasta - YouTube", "https://www.youtube.com/watch?v=pasta"],
  ["Town Square - Google Maps", "https://maps.google.com/maps?q=Town+Square"],
  ["Order 112-3 - Amazon", "https://www.amazon.com/gp/css/order-history"],
  ["r/chrome - Reddit", "https://www.reddit.com/r/chrome/"],
  ["The Bear - Netflix", "https://www.netflix.com/watch/thebear"],
  ["Saved - Reddit", "https://www.reddit.com/user/me/saved"],
];

function expand(rows: SeedRow[], windowId: number, startId: number, activeOffset: number): TabModel[] {
  return rows.map((row, index) => ({
    id: startId + index,
    windowId,
    index,
    pinned: row[2] === true,
    title: row[0],
    url: row[1],
    groupId: -1,
    active: index === activeOffset,
  }));
}

export function seedTabs(): TabModel[] {
  return [...expand(WORK, 1, 1, 2), ...expand(PERSONAL, 2, 100, 0)];
}
