import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Download, GripVertical, Pin } from "lucide-react";
import { seedTabs, WINDOWS } from "@/lib/demo-data";
import type { GroupModel, Settings, TabModel } from "@/lib/model";
import {
  applyCollapse,
  applyGroup,
  applySort,
  applyUngroup,
  blocksForWindow,
  countDomains,
  DEFAULT_SETTINGS,
  describePlan,
  labelFor,
  layoutSignature,
  matchNoun,
  monogramLetter,
  moveTab,
  normalizeSettings,
  toggleGroup,
  ungroupOne,
} from "../../extension/order.js";

const GROUP_DOT: Record<string, string> = {
  grey: "bg-group-grey",
  blue: "bg-group-blue",
  red: "bg-group-red",
  yellow: "bg-group-yellow",
  green: "bg-group-green",
  pink: "bg-group-pink",
  purple: "bg-group-purple",
  cyan: "bg-group-cyan",
};

const GROUP_EDGE: Record<string, string> = {
  grey: "border-group-grey",
  blue: "border-group-blue",
  red: "border-group-red",
  yellow: "border-group-yellow",
  green: "border-group-green",
  pink: "border-group-pink",
  purple: "border-group-purple",
  cyan: "border-group-cyan",
};

type Layout = { tabs: TabModel[]; groups: GroupModel[] };

export function Studio() {
  const [settings, setSettings] = useState<Settings>({ ...DEFAULT_SETTINGS });
  const [tabs, setTabs] = useState<TabModel[]>(() => seedTabs());
  const [groups, setGroups] = useState<GroupModel[]>([]);
  const [past, setPast] = useState<Layout[]>([]);
  const [status, setStatus] = useState("Sample desk. These tabs are not yours.");
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [focused, setFocused] = useState(1);
  const [over, setOver] = useState<{ id: number; after: boolean } | null>(null);
  const listRef = useRef<HTMLElement>(null);
  const flips = useRef(new Map<string, DOMRect>());
  const dragId = useRef<number | null>(null);
  const skipSave = useRef(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("fold-settings");
      if (raw) setSettings(normalizeSettings(JSON.parse(raw)));
    } catch {
      /* Keep defaults if storage is unreadable. */
    }
  }, []);

  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    localStorage.setItem("fold-settings", JSON.stringify(settings));
  }, [settings]);

  useLayoutEffect(() => {
    const root = listRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = new Map<string, DOMRect>();
    for (const node of root.querySelectorAll<HTMLElement>("[data-flip]")) {
      const id = node.dataset.flip;
      if (!id) continue;
      const box = node.getBoundingClientRect();
      const prev = flips.current.get(id);
      if (prev && !reduce) {
        const dy = prev.top - box.top;
        if (Math.abs(dy) > 1) {
          node.animate([{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }], {
            duration: 250,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          });
        }
      }
      next.set(id, box);
    }
    flips.current = next;
  });

  const setDropOver = (next: { id: number; after: boolean } | null) => {
    setOver((current) => (current?.id === next?.id && current?.after === next?.after ? current : next));
  };

  const only = settings.scope === "all" ? null : focused;
  const windowName = WINDOWS.find((win) => win.id === focused)?.title ?? "This window";
  const sites = countDomains(tabs, settings.match);
  const inScope = groups.filter((group) => only == null || group.windowId === only);
  const allCollapsed = inScope.length > 0 && inScope.every((group) => group.collapsed);

  function commitLocal(next: Layout, message: string, reveal = false) {
    if (layoutSignature(tabs, groups) === layoutSignature(next.tabs, next.groups)) {
      setStatus("Already arranged that way.");
      return;
    }
    setPast((stack) => [...stack, { tabs, groups }].slice(-30));
    setTabs(next.tabs);
    setGroups(next.groups);
    setStatus(message);
    if (!reveal) return;
    const narrow = window.matchMedia("(max-width: 1023px)").matches;
    if (!narrow) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    listRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function onGroup() {
    const next = applyGroup(tabs, groups, settings, only);
    const noun = matchNoun(settings.match, next.grouped);
    const message =
      next.grouped === 0
        ? "Put matching tabs together. None had enough tabs to group."
        : `Grouped ${next.grouped} ${noun}.${next.loose ? ` ${next.loose} left loose.` : ""}`;
    commitLocal(next, message, true);
  }

  function onSort(mode: "domain" | "title") {
    const next = applySort(tabs, groups, mode, settings, only);
    commitLocal(next, mode === "title" ? "Sorted by title." : `Sorted by ${matchNoun(settings.match, 2)}.`, true);
  }

  function onUngroup() {
    commitLocal(applyUngroup(tabs, groups, only), "Cleared groups.", true);
  }

  function onCollapseAll() {
    if (!inScope.length) {
      setStatus("No groups yet.");
      return;
    }
    const collapsed = !allCollapsed;
    commitLocal(
      { tabs, groups: applyCollapse(groups, collapsed, only) },
      collapsed ? "Collapsed groups." : "Expanded groups.",
      true,
    );
  }

  function onUndo() {
    const prev = past[past.length - 1];
    if (!prev) return;
    setPast((stack) => stack.slice(0, -1));
    setTabs(prev.tabs);
    setGroups(prev.groups);
    setStatus("Undid the last change.");
  }

  function onReset() {
    setTabs(seedTabs());
    setGroups([]);
    setPast([]);
    setStatus("Sample restored.");
  }

  function dropOn(target: TabModel, after: boolean) {
    const fromId = dragId.current;
    dragId.current = null;
    setOver(null);
    if (fromId == null || fromId === target.id || target.pinned) return;
    const from = tabs.find((tab) => tab.id === fromId);
    if (!from || from.windowId !== target.windowId || from.pinned) return;
    const next = moveTab(tabs, groups, fromId, target.index + (after ? 1 : 0));
    commitLocal(next, "Moved tab.");
  }

  return (
    <main
      className="mx-auto w-full min-w-0 max-w-6xl overflow-x-clip px-4 py-6 sm:py-8"
      onContextMenu={(event) => {
        event.preventDefault();
        setMenu({ x: event.clientX, y: event.clientY });
      }}
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <FoldMark />
            <h1 className="text-2xl font-semibold tracking-tight">Fold</h1>
          </div>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Reorder tabs by domain. Group the ones that match.
          </p>
        </div>
        <p className="shrink-0 pt-1 text-right text-sm text-subtle tabular-nums">
          {tabs.length} tabs
          <span className="block">{sites} {matchNoun(settings.match, sites)}</span>
        </p>
      </header>

      <div className="mt-6 grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section
          ref={listRef}
          aria-label="Sample tabs"
          className="order-2 min-w-0 scroll-mt-4 rounded-xl border border-line bg-surface p-4 lg:order-1"
        >
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-semibold">Sample desk</h2>
            <p className="text-xs text-subtle">Right-click for actions</p>
          </div>
          <div className="grid gap-5">
            {WINDOWS.map((win) => {
              const outside = settings.scope === "window" && win.id !== focused;
              const count = tabs.filter((tab) => tab.windowId === win.id).length;
              return (
                <section key={win.id} className={outside ? "opacity-60" : undefined}>
                  <div className="mb-2 flex items-baseline justify-between gap-3">
                    <h3 className="text-sm font-medium">{win.title}</h3>
                    <p className="text-xs text-subtle tabular-nums">
                      {outside ? "Outside this action · " : ""}
                      {count} tabs
                    </p>
                  </div>
                  <div className="grid gap-1">
                    {blocksForWindow(tabs, groups, win.id).map((block) =>
                      block.type === "group" ? (
                        <GroupBlock
                          key={`g-${block.group.id}`}
                          group={block.group}
                          members={block.tabs}
                          match={settings.match}
                          over={over}
                          onToggle={() =>
                            commitLocal(
                              { tabs, groups: toggleGroup(groups, block.group.id) },
                              block.group.collapsed ? "Expanded group." : "Collapsed group.",
                            )
                          }
                          onUngroup={() =>
                            commitLocal(ungroupOne(tabs, groups, block.group.id), `Ungrouped ${block.group.title}.`)
                          }
                          onDragStart={(id) => {
                            dragId.current = id;
                          }}
                          onDragEnd={() => {
                            dragId.current = null;
                            setOver(null);
                          }}
                          onOver={setDropOver}
                          onDrop={dropOn}
                          onDropHeader={() => {
                            const first = block.tabs[0];
                            if (first) dropOn(first, false);
                          }}
                        />
                      ) : (
                        <TabRow
                          key={`t-${block.tab.id}`}
                          tab={block.tab}
                          match={settings.match}
                          showDomain
                          over={over}
                          onDragStart={(id) => {
                            dragId.current = id;
                          }}
                          onDragEnd={() => {
                            dragId.current = null;
                            setOver(null);
                          }}
                          onOver={setDropOver}
                          onDrop={dropOn}
                        />
                      ),
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </section>

        <aside className="order-1 grid min-w-0 gap-3 lg:sticky lg:top-4 lg:order-2">
          <Controls
            settings={settings}
            windowName={windowName}
            focused={focused}
            status={status}
            canUndo={past.length > 0}
            collapseLabel={allCollapsed ? "Expand" : "Collapse"}
            onSettings={(patch) => setSettings((current) => ({ ...current, ...patch }))}
            onFocus={setFocused}
            onGroup={onGroup}
            onSort={onSort}
            onUngroup={onUngroup}
            onCollapse={onCollapseAll}
            onUndo={onUndo}
            onReset={onReset}
            showOptions="desktop"
          />
        </aside>
      </div>

      <div className="mt-4 lg:hidden">
        <Options settings={settings} onSettings={(patch) => setSettings((current) => ({ ...current, ...patch }))} />
        <button
          type="button"
          onClick={onReset}
          className="mt-2 h-11 w-full rounded-md text-sm font-medium text-muted"
        >
          Reset sample
        </button>
      </div>

      <section className="mt-4 rounded-xl border border-line bg-surface p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-base font-semibold">Use it on your tabs</h2>
            <p className="mt-1 max-w-xl text-sm text-muted">
              The desk above is a sample. The download is the Chrome extension. It reads titles and addresses on
              your computer and does not upload them.
            </p>
          </div>
          <a
            href="/fold-extension.zip"
            download="fold-extension.zip"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-fg px-4 text-sm font-semibold text-bg"
          >
            <Download className="size-4" aria-hidden="true" />
            Download Fold
          </a>
        </div>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          <Step n="1" title="Download" body="Save the extension zip." />
          <Step n="2" title="Unzip" body="Keep the folder. The manifest file sits at its top." />
          <Step
            n="3"
            title="Load unpacked"
            body="Open chrome://extensions, turn on Developer mode, and choose that folder."
          />
        </ol>
        <p className="mt-4 text-sm break-words text-subtle">
          Right-click a page or the Fold icon for the same actions. Pin Fold from the toolbar. Alt+Shift+D sorts
          the current window. Alt+Shift+G groups it. Change those at chrome://extensions/shortcuts.
        </p>
      </section>
      {menu ? (
        <DeskMenu
          x={menu.x}
          y={menu.y}
          settings={settings}
          canUndo={past.length > 0}
          collapseLabel={allCollapsed ? "Expand groups" : "Collapse groups"}
          onClose={() => setMenu(null)}
          onGroup={() => {
            onGroup();
            setMenu(null);
          }}
          onSort={(mode) => {
            onSort(mode);
            setMenu(null);
          }}
          onUngroup={() => {
            onUngroup();
            setMenu(null);
          }}
          onCollapse={() => {
            onCollapseAll();
            setMenu(null);
          }}
          onUndo={() => {
            onUndo();
            setMenu(null);
          }}
          onSettings={(patch, message) => {
            setSettings((current) => ({ ...current, ...patch }));
            setStatus(message);
            setMenu(null);
          }}
        />
      ) : null}
    </main>
  );
}

function FoldMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 text-fg">
      <rect x="3" y="5" width="18" height="2.4" rx="1.2" fill="currentColor" />
      <rect x="8" y="10.8" width="13" height="2.4" rx="1.2" fill="currentColor" />
      <rect x="3" y="16.6" width="18" height="2.4" rx="1.2" fill="currentColor" />
    </svg>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-raised text-sm font-semibold">
        {n}
      </span>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-sm break-words text-muted">{body}</p>
      </div>
    </li>
  );
}

function Controls({
  settings,
  windowName,
  focused,
  status,
  canUndo,
  collapseLabel,
  onSettings,
  onFocus,
  onGroup,
  onSort,
  onUngroup,
  onCollapse,
  onUndo,
  onReset,
  showOptions,
}: {
  settings: Settings;
  windowName: string;
  focused: number;
  status: string;
  canUndo: boolean;
  collapseLabel: string;
  onSettings: (patch: Partial<Settings>) => void;
  onFocus: (id: number) => void;
  onGroup: () => void;
  onSort: (mode: "domain" | "title") => void;
  onUngroup: () => void;
  onCollapse: () => void;
  onUndo: () => void;
  onReset: () => void;
  showOptions: "desktop" | "mobile";
}) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-surface p-4">
      <Segmented
        label="Scope"
        value={settings.scope}
        onChange={(scope) => onSettings({ scope })}
        options={[
          { value: "window", label: "This window" },
          { value: "all", label: "All windows" },
        ]}
      />
      {settings.scope === "window" ? (
        <div className="mt-3">
          <Segmented
            label="Sample window"
            value={String(focused)}
            onChange={(id) => onFocus(Number(id))}
            options={WINDOWS.map((win) => ({ value: String(win.id), label: win.title }))}
          />
        </div>
      ) : null}
      <div className="mt-3 grid gap-2">
        <button
          type="button"
          onClick={onGroup}
          className="h-11 rounded-md bg-fg text-sm font-semibold text-bg hover:opacity-90"
        >
          Group by domain
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSort("domain")}
            className="h-11 rounded-md border border-line bg-raised text-sm font-semibold hover:opacity-90"
          >
            Sort by domain
          </button>
          <button
            type="button"
            onClick={() => onSort("title")}
            className="h-11 rounded-md border border-line bg-raised text-sm font-semibold hover:opacity-90"
          >
            Sort by title
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onUngroup}
            className="h-11 rounded-md border border-line bg-raised text-sm font-semibold hover:opacity-90"
          >
            Ungroup
          </button>
          <button
            type="button"
            onClick={onCollapse}
            className="h-11 rounded-md border border-line bg-raised text-sm font-semibold hover:opacity-90"
          >
            {collapseLabel}
          </button>
        </div>
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="h-11 rounded-md text-sm font-semibold text-muted disabled:opacity-40"
        >
          Undo
        </button>
      </div>
      <p className="mt-3 text-xs text-muted">{describePlan(settings, windowName)}</p>
      <p className="mt-1 min-h-5 text-sm" role="status">
        {status}
      </p>
      {showOptions === "desktop" ? (
        <div className="mt-2 hidden border-t border-line pt-3 lg:block">
          <Options settings={settings} onSettings={onSettings} />
          <button type="button" onClick={onReset} className="mt-1 h-11 w-full rounded-md text-sm font-medium text-muted">
            Reset sample
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Options({
  settings,
  onSettings,
}: {
  settings: Settings;
  onSettings: (patch: Partial<Settings>) => void;
}) {
  return (
    <div className="grid gap-3">
      <Segmented
        label="Match"
        value={settings.match}
        onChange={(match) => onSettings({ match })}
        options={[
          { value: "host", label: "Site" },
          { value: "root", label: "Root" },
          { value: "activity", label: "Activity" },
        ]}
      />
      <Segmented
        label="Domain order"
        value={settings.domainSort}
        onChange={(domainSort) => onSettings({ domainSort })}
        options={[
          { value: "az", label: "A to Z" },
          { value: "count", label: "Busiest" },
        ]}
      />
      <div className="flex min-h-11 items-center justify-between gap-3">
        <span className="text-sm">Minimum tabs in a group</span>
        <span className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Decrease minimum"
            onClick={() => onSettings({ minGroup: Math.max(1, settings.minGroup - 1) })}
            className="flex size-11 items-center justify-center rounded-sm border border-line bg-raised text-sm"
          >
            −
          </button>
          <span className="w-6 text-center text-sm tabular-nums">{settings.minGroup}</span>
          <button
            type="button"
            aria-label="Increase minimum"
            onClick={() => onSettings({ minGroup: Math.min(8, settings.minGroup + 1) })}
            className="flex size-11 items-center justify-center rounded-sm border border-line bg-raised text-sm"
          >
            +
          </button>
        </span>
      </div>
      <Switch
        checked={settings.keepPinned}
        onChange={(keepPinned) => onSettings({ keepPinned })}
        label="Leave pinned tabs in place"
      />
      <Switch
        checked={settings.collapse}
        onChange={(collapse) => onSettings({ collapse })}
        label="Collapse new groups"
      />
    </div>
  );
}

function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div>
      <p className="mb-2 text-xs text-subtle">{label}</p>
      <div
        role="radiogroup"
        aria-label={label}
        className={`grid gap-1 rounded-md bg-bg p-1 ${options.length > 2 ? "grid-cols-3" : "grid-cols-2"}`}
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={
                "h-10 rounded-sm text-sm font-medium " +
                (selected ? "bg-raised text-fg" : "text-muted hover:text-fg")
              }
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex h-11 items-center justify-between gap-3 text-left text-sm"
    >
      <span>{label}</span>
      <span
        className={
          "relative h-6 w-11 shrink-0 rounded-full " + (checked ? "bg-fg" : "border border-line bg-raised")
        }
        aria-hidden="true"
      >
        <span
          className={
            "knob absolute top-0.5 left-0.5 size-5 rounded-full " +
            (checked ? "translate-x-5 bg-bg" : "bg-muted")
          }
        />
      </span>
    </button>
  );
}

function GroupBlock({
  group,
  members,
  match,
  over,
  onToggle,
  onUngroup,
  onDragStart,
  onDragEnd,
  onOver,
  onDrop,
  onDropHeader,
}: {
  group: GroupModel;
  members: TabModel[];
  match: Settings["match"];
  over: { id: number; after: boolean } | null;
  onToggle: () => void;
  onUngroup: () => void;
  onDragStart: (id: number) => void;
  onDragEnd: () => void;
  onOver: (over: { id: number; after: boolean } | null) => void;
  onDrop: (tab: TabModel, after: boolean) => void;
  onDropHeader: () => void;
}) {
  const edge = GROUP_EDGE[group.color] ?? "border-group-grey";
  const dot = GROUP_DOT[group.color] ?? "bg-group-grey";
  return (
    <div data-flip={`g-${group.id}`} className={`border-l-2 pl-3 ${edge}`}>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onToggle}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            onDropHeader();
          }}
          className="flex h-11 min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className={`size-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
          <span className="truncate text-sm font-semibold">{group.title}</span>
          <span className="ml-auto text-xs text-subtle tabular-nums">{members.length}</span>
        </button>
        <button type="button" onClick={onUngroup} className="h-11 px-2 text-xs font-medium text-muted">
          Ungroup
        </button>
      </div>
      {group.collapsed
        ? null
        : members.map((tab) => (
            <TabRow
              key={tab.id}
              tab={tab}
              match={match}
              showDomain={false}
              over={over}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onOver={onOver}
              onDrop={onDrop}
            />
          ))}
    </div>
  );
}

function TabRow({
  tab,
  match,
  showDomain,
  over,
  onDragStart,
  onDragEnd,
  onOver,
  onDrop,
}: {
  tab: TabModel;
  match: Settings["match"];
  showDomain: boolean;
  over: { id: number; after: boolean } | null;
  onDragStart: (id: number) => void;
  onDragEnd: () => void;
  onOver: (over: { id: number; after: boolean } | null) => void;
  onDrop: (tab: TabModel, after: boolean) => void;
}) {
  const marker = over?.id === tab.id ? (over.after ? "drop-after" : "drop-before") : "";
  return (
    <div
      data-flip={`t-${tab.id}`}
      draggable={!tab.pinned}
      onDragStart={(event) => {
        if (tab.pinned) return;
        onDragStart(tab.id);
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(tab.id));
      }}
      onDragEnd={onDragEnd}
      onDragOver={(event) => {
        if (tab.pinned) return;
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        onOver({ id: tab.id, after: event.clientY > rect.top + rect.height / 2 });
      }}
      onDrop={(event) => {
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        onDrop(tab, event.clientY > rect.top + rect.height / 2);
      }}
      className={`flex h-11 items-center gap-3 rounded-sm px-1 ${marker} ${tab.pinned ? "" : "cursor-grab"}`}
    >
      {tab.pinned ? (
        <Pin className="size-4 shrink-0 text-subtle" aria-label="Pinned" />
      ) : (
        <GripVertical className="size-4 shrink-0 text-subtle" aria-hidden="true" />
      )}
      <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-raised font-mono text-xs text-muted">
        {monogramLetter(tab.url, match)}
      </span>
      <span className={`min-w-0 flex-1 truncate text-sm ${tab.active ? "font-semibold" : ""}`}>{tab.title}</span>
      {showDomain ? (
        <span className="hidden max-w-36 truncate font-mono text-xs text-subtle sm:block">
          {labelFor(tab.url, match)}
        </span>
      ) : null}
    </div>
  );
}

function DeskMenu({
  x,
  y,
  settings,
  canUndo,
  collapseLabel,
  onClose,
  onGroup,
  onSort,
  onUngroup,
  onCollapse,
  onUndo,
  onSettings,
}: {
  x: number;
  y: number;
  settings: Settings;
  canUndo: boolean;
  collapseLabel: string;
  onClose: () => void;
  onGroup: () => void;
  onSort: (mode: "domain" | "title") => void;
  onUngroup: () => void;
  onCollapse: () => void;
  onUndo: () => void;
  onSettings: (patch: Partial<Settings>, message: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x, y });

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const box = node.getBoundingClientRect();
    setPos({
      x: Math.max(8, Math.min(x, window.innerWidth - box.width - 8)),
      y: Math.max(8, Math.min(y, window.innerHeight - box.height - 8)),
    });
  }, [x, y]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    function onPointer(event: PointerEvent) {
      if (event.target instanceof Node && ref.current?.contains(event.target)) return;
      onClose();
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      role="menu"
      aria-label="Fold"
      className="fixed z-30 w-56 rounded-lg border border-line bg-raised p-1"
      style={{ left: pos.x, top: pos.y }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <MenuItem label="Group by domain" onClick={onGroup} />
      <MenuItem label="Sort by domain" onClick={() => onSort("domain")} />
      <MenuItem label="Sort by title" onClick={() => onSort("title")} />
      <MenuItem label="Ungroup" onClick={onUngroup} />
      <MenuItem label={collapseLabel} onClick={onCollapse} />
      <MenuItem label="Undo" onClick={onUndo} disabled={!canUndo} />
      <p className="px-2 pb-1 pt-2 text-xs text-subtle">Scope</p>
      <MenuChoice
        label="This window"
        checked={settings.scope !== "all"}
        onClick={() => onSettings({ scope: "window" }, "Scope set to this window.")}
      />
      <MenuChoice
        label="All windows"
        checked={settings.scope === "all"}
        onClick={() => onSettings({ scope: "all" }, "Scope set to all windows.")}
      />
      <p className="px-2 pb-1 pt-2 text-xs text-subtle">Match</p>
      <MenuChoice
        label="Site"
        checked={settings.match === "host"}
        onClick={() => onSettings({ match: "host" }, "Match set to site.")}
      />
      <MenuChoice
        label="Root domain"
        checked={settings.match === "root"}
        onClick={() => onSettings({ match: "root" }, "Match set to root domain.")}
      />
      <MenuChoice
        label="Activity"
        checked={settings.match === "activity"}
        onClick={() => onSettings({ match: "activity" }, "Match set to activity.")}
      />
    </div>
  );
}

function MenuItem({ label, onClick, disabled = false }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className="flex h-9 w-full items-center rounded-sm px-2 text-left text-sm enabled:hover:bg-bg disabled:text-subtle"
    >
      {label}
    </button>
  );
}

function MenuChoice({ label, checked, onClick }: { label: string; checked: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      onClick={onClick}
      className="flex h-9 w-full items-center gap-2 rounded-sm px-2 text-left text-sm hover:bg-bg"
    >
      <span className={`size-1.5 rounded-full ${checked ? "bg-fg" : "bg-transparent"}`} aria-hidden="true" />
      {label}
    </button>
  );
}
