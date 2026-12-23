import assert from "node:assert/strict";
import test from "node:test";
import {
  applyGroup,
  applySort,
  blocksForWindow,
  DEFAULT_SETTINGS,
  domainKey,
  groupLabel,
  hostname,
  labelFor,
  layoutSignature,
  moveTab,
  rootDomain,
} from "./order.js";

/**
 * @param {Array<[string, string, boolean?]>} rows
 * @param {number} windowId
 * @param {number} startId
 */
function tabsFrom(rows, windowId, startId) {
  return rows.map((row, index) => ({
    id: startId + index,
    windowId,
    index,
    pinned: !!row[2],
    title: row[0],
    url: row[1],
    groupId: -1,
  }));
}

test("hostname and root domain", () => {
  assert.equal(hostname("https://www.GitHub.com/acme"), "github.com");
  assert.equal(hostname("chrome://extensions"), "chrome");
  assert.equal(domainKey("https://mail.google.com/mail", "host"), "mail.google.com");
  assert.equal(domainKey("https://docs.google.com/document/d/1", "root"), "google.com");
  assert.equal(rootDomain("news.bbc.co.uk"), "bbc.co.uk");
  assert.equal(rootDomain("foo.github.io"), "foo.github.io");
  assert.equal(rootDomain("a.foo.github.io"), "foo.github.io");
  assert.equal(rootDomain("localhost"), "localhost");
});

test("sort clusters a site and leaves pinned tabs in place", () => {
  const tabs = tabsFrom(
    [
      ["Inbox", "https://mail.google.com/mail", true],
      ["PR", "https://github.com/acme/fold/pull/1", false],
      ["Video", "https://www.youtube.com/watch?v=1", false],
      ["Issues", "https://github.com/acme/fold/issues", false],
      ["Mail", "https://mail.google.com/mail/u/0/#inbox/x", false],
      ["Actions", "https://github.com/acme/fold/actions", false],
    ],
    1,
    1,
  );
  const next = applySort(tabs, [], "domain", { ...DEFAULT_SETTINGS }, 1);
  assert.equal(next.tabs[0]?.title, "Inbox");
  assert.equal(next.tabs[0]?.pinned, true);
  const free = next.tabs.filter((tab) => !tab.pinned);
  const keys = free.map((tab) => domainKey(tab.url, "host"));
  assert.deepEqual(keys, [...keys].sort((a, b) => a.localeCompare(b)));
  const github = free.filter((tab) => domainKey(tab.url, "host") === "github.com");
  const indexes = github.map((tab) => tab.index);
  assert.equal(Math.max(...indexes) - Math.min(...indexes), github.length - 1);
  assert.ok(next.tabs.every((tab) => tab.groupId === -1));
});

test("group wraps repeats and skips singles and pinned tabs", () => {
  const tabs = tabsFrom(
    [
      ["Inbox", "https://mail.google.com/mail", true],
      ["PR", "https://github.com/acme/fold/pull/1", false],
      ["Video", "https://www.youtube.com/watch?v=1", false],
      ["Issues", "https://github.com/acme/fold/issues", false],
    ],
    1,
    1,
  );
  const other = tabsFrom([["Saved", "https://www.reddit.com/r/chrome", false]], 2, 50);
  const next = applyGroup([...tabs, ...other], [], { ...DEFAULT_SETTINGS, scope: "window" }, 1);
  assert.equal(next.grouped, 1);
  assert.equal(next.loose, 1);
  const github = next.tabs.filter((tab) => domainKey(tab.url, "host") === "github.com");
  assert.ok(github.every((tab) => tab.groupId !== -1));
  assert.equal(new Set(github.map((tab) => tab.groupId)).size, 1);
  const pinned = next.tabs.find((tab) => tab.pinned);
  assert.equal(pinned?.groupId, -1);
  const reddit = next.tabs.find((tab) => tab.id === 50);
  assert.equal(reddit?.index, 0);
  assert.equal(reddit?.groupId, -1);

  const again = applyGroup(next.tabs, next.groups, DEFAULT_SETTINGS, 1);
  assert.equal(layoutSignature(next.tabs, next.groups), layoutSignature(again.tabs, again.groups));

  const blocks = blocksForWindow(next.tabs, next.groups, 1);
  assert.equal(blocks.some((block) => block.type === "group" && block.tabs.length === 2), true);
});

test("activity folds code hosts into Code review and keeps mail apart from docs", () => {
  const tabs = tabsFrom(
    [
      ["PR", "https://github.com/acme/fold/pull/1", false],
      ["MR", "https://gitlab.com/acme/fold/-/merge_requests/2", false],
      ["BB", "https://bitbucket.org/acme/platform/pull-requests/3", false],
      ["Mail", "https://mail.google.com/mail", false],
      ["Other mail", "https://outlook.office.com/mail/", false],
      ["Doc", "https://docs.google.com/document/d/1", false],
      ["AWS", "https://console.aws.amazon.com/console/home", false],
      ["Shop", "https://www.amazon.com/s?k=cable", false],
    ],
    1,
    1,
  );
  const next = applyGroup(tabs, [], { ...DEFAULT_SETTINGS, match: "activity", minGroup: 2 }, 1);
  const review = next.groups.find((group) => group.title === "Code review");
  assert.ok(review);
  assert.equal(next.tabs.filter((tab) => tab.groupId === review.id).length, 3);
  const mail = next.groups.find((group) => group.title === "Mail");
  assert.ok(mail);
  assert.equal(next.tabs.filter((tab) => tab.groupId === mail.id).length, 2);
  assert.equal(next.groups.some((group) => group.title === "Docs"), false);
  assert.equal(domainKey("https://console.aws.amazon.com/ec2", "activity"), "cloud");
  assert.equal(domainKey("https://www.amazon.com/dp/1", "activity"), "shopping");
  assert.equal(labelFor("https://app.slack.com/client/T/C", "host"), "Slack");
  assert.equal(groupLabel("github.com", "host"), "GitHub");
});

test("site mode names GitHub and does not merge GitLab", () => {
  const tabs = tabsFrom(
    [
      ["A", "https://github.com/acme/a", false],
      ["B", "https://github.com/acme/b", false],
      ["C", "https://gitlab.com/acme/c", false],
    ],
    1,
    1,
  );
  const next = applyGroup(tabs, [], DEFAULT_SETTINGS, 1);
  assert.equal(next.grouped, 1);
  assert.equal(next.groups[0]?.title, "GitHub");
  assert.equal(next.tabs.find((tab) => tab.title === "C")?.groupId, -1);
});

test("root match merges google sites", () => {
  const tabs = tabsFrom(
    [
      ["Mail", "https://mail.google.com/mail", false],
      ["Doc", "https://docs.google.com/document/d/1", false],
    ],
    1,
    1,
  );
  const host = applyGroup(tabs, [], DEFAULT_SETTINGS, 1);
  assert.equal(host.grouped, 0);
  const root = applyGroup(tabs, [], { ...DEFAULT_SETTINGS, match: "root" }, 1);
  assert.equal(root.grouped, 1);
  assert.equal(root.groups[0]?.title, "google.com");
});

test("manual move joins a group and cannot pass pinned tabs", () => {
  const tabs = tabsFrom(
    [
      ["Pin", "https://calendar.google.com/", true],
      ["A", "https://github.com/acme/a", false],
      ["B", "https://github.com/acme/b", false],
      ["C", "https://example.com/", false],
    ],
    1,
    1,
  );
  const grouped = applyGroup(tabs, [], DEFAULT_SETTINGS, 1);
  const loose = grouped.tabs.find((tab) => domainKey(tab.url, "host") === "example.com");
  assert.ok(loose);
  const github = grouped.tabs.find((tab) => tab.title === "A");
  assert.ok(github);
  const moved = moveTab(grouped.tabs, grouped.groups, loose.id, github.index);
  const placed = moved.tabs.find((tab) => tab.id === loose.id);
  assert.equal(placed?.groupId, github.groupId);
  assert.equal(moved.tabs[0]?.pinned, true);
  assert.equal(moved.tabs[0]?.index, 0);
});
