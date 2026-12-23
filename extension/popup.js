import {
  applyCollapse,
  applyGroup,
  applySort,
  applyUngroup,
  blocksForWindow,
  describePlan,
  domainKey,
  labelFor,
  layoutSignature,
  matchNoun,
  monogramLetter,
  moveTab,
  toggleGroup,
  ungroupOne,
} from "./order.js";
import { commit, commitCollapse, loadWorld, popUndo, pushUndo, saveSettings, undoCount } from "./chrome-api.js";

const stat = document.querySelector("#stat");
const plan = document.querySelector("#plan");
const status = document.querySelector("#status");
const list = document.querySelector("#list");
const undoBtn = document.querySelector("#undo");
const collapseBtn = document.querySelector("#collapse");
const minValue = document.querySelector("#min-value");

/** @type {Awaited<ReturnType<typeof loadWorld>> | null} */
let world = null;
let undos = 0;
/** @type {number | null} */
let dragId = null;

const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

function setStatus(text) {
  if (status) status.textContent = text;
}

/**
 * @param {string} url
 */
function safeIcon(url) {
  if (!url) return "";
  if (url.startsWith("https:") || url.startsWith("chrome://favicon")) return url;
  return "";
}

function render() {
  if (!world || !stat || !plan || !list || !undoBtn || !collapseBtn || !minValue) return;
  const { settings, tabs, groups, windows, currentWindowId } = world;
  const kinds = new Set(tabs.map((tab) => domainKey(tab.url, settings.match))).size;
  stat.textContent = `${tabs.length} tabs · ${kinds} ${matchNoun(settings.match, kinds)}`;
  plan.textContent = describePlan(settings, "This window");

  const scopeWindow = settings.scope !== "all";
  $("scope-window").setAttribute("aria-checked", scopeWindow ? "true" : "false");
  $("scope-all").setAttribute("aria-checked", scopeWindow ? "false" : "true");
  $("match-host").setAttribute("aria-checked", settings.match === "host" ? "true" : "false");
  $("match-root").setAttribute("aria-checked", settings.match === "root" ? "true" : "false");
  $("match-activity").setAttribute("aria-checked", settings.match === "activity" ? "true" : "false");
  $("order-az").setAttribute("aria-checked", settings.domainSort === "az" ? "true" : "false");
  $("order-count").setAttribute("aria-checked", settings.domainSort === "count" ? "true" : "false");
  $("pin-toggle").setAttribute("aria-checked", settings.keepPinned ? "true" : "false");
  $("collapse-toggle").setAttribute("aria-checked", settings.collapse ? "true" : "false");
  minValue.textContent = String(settings.minGroup);

  const visible = windows.filter((win) => !scopeWindow || win.id === currentWindowId);
  const inScope = groups.filter((group) => !scopeWindow || group.windowId === currentWindowId);
  const allCollapsed = inScope.length > 0 && inScope.every((group) => group.collapsed);
  collapseBtn.textContent = allCollapsed ? "Expand" : "Collapse";
  undoBtn.toggleAttribute("disabled", undos === 0);

  list.replaceChildren();
  if (!tabs.length) {
    list.append(node("li", "empty", "No tabs in a normal window."));
    return;
  }

  for (const win of visible) {
    const winTabs = tabs.filter((tab) => tab.windowId === win.id);
    if (!winTabs.length) continue;
    const heading = win.id === currentWindowId ? "This window" : windowLabel(winTabs);
    list.append(node("li", "win", `${heading} · ${winTabs.length}`));
    for (const block of blocksForWindow(tabs, groups, win.id)) {
      if (block.type === "group") {
        list.append(groupBlock(block.group, block.tabs));
      } else {
        const item = node("li");
        item.append(tabRow(block.tab, true));
        list.append(item);
      }
    }
  }
}

/**
 * @param {import("./order.js").TabModel[]} winTabs
 */
function windowLabel(winTabs) {
  const active = winTabs.find((tab) => tab.active) || winTabs[0];
  return active ? domainKey(active.url, "host") : "Window";
}

/**
 * @param {string} tag
 * @param {string} className
 * @param {string} [text]
 */
function node(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text != null) el.textContent = text;
  return el;
}

/**
 * @param {import("./order.js").GroupModel} group
 * @param {import("./order.js").TabModel[]} members
 */
function groupBlock(group, members) {
  const item = node("li", `group ${group.color}`);
  const head = node("div", "ghead");
  const toggle = /** @type {HTMLButtonElement} */ (node("button", "ghead"));
  toggle.type = "button";
  const dot = node("span", `dot ${group.color}`);
  const name = node("span", "name", group.title || "Group");
  const count = node("span", "count", String(members.length));
  toggle.append(dot, name, count);
  toggle.addEventListener("click", () => {
    if (!world) return;
    void applyAndCommit(
      { tabs: world.tabs, groups: toggleGroup(world.groups, group.id) },
      group.collapsed ? "Expanded group." : "Collapsed group.",
      "collapse",
    );
  });
  toggle.addEventListener("dragover", (event) => event.preventDefault());
  toggle.addEventListener("drop", (event) => {
    event.preventDefault();
    const first = members[0];
    if (first) void onDrop(first, false);
  });

  const clear = /** @type {HTMLButtonElement} */ (node("button", "linkish", "Ungroup"));
  clear.type = "button";
  clear.addEventListener("click", () => {
    if (!world) return;
    const next = ungroupOne(world.tabs, world.groups, group.id);
    void applyAndCommit(next, "Ungrouped " + (group.title || "group") + ".", "layout");
  });
  head.append(toggle, clear);
  item.append(head);
  if (!group.collapsed) {
    for (const tab of members) item.append(tabRow(tab, false));
  }
  return item;
}

/**
 * @param {import("./order.js").TabModel} tab
 * @param {boolean} showDomain
 */
function tabRow(tab, showDomain) {
  const row = node("div", "tab" + (tab.pinned ? " pinned" : "") + (tab.active ? " active" : ""));
  row.draggable = !tab.pinned;
  const mark = node("span", "mono");
  const src = safeIcon(tab.favIconUrl || "");
  if (src) {
    const img = document.createElement("img");
    img.alt = "";
    img.src = src;
    img.addEventListener("error", () => {
      img.remove();
      mark.textContent = monogramLetter(tab.url, world?.settings.match || "host");
    });
    mark.append(img);
  } else if (world) {
    mark.textContent = monogramLetter(tab.url, world.settings.match);
  }
  const name = node("span", "name", tab.pinned ? "Pinned · " + tab.title : tab.title);
  row.append(mark, name);
  if (showDomain && world) {
    row.append(node("span", "domain", labelFor(tab.url, world.settings.match)));
  }
  if (!tab.pinned) {
    row.addEventListener("dragstart", (event) => {
      dragId = tab.id;
      event.dataTransfer?.setData("text/plain", String(tab.id));
      if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
    });
    row.addEventListener("dragend", () => {
      dragId = null;
      list?.querySelectorAll(".over-before, .over-after").forEach((el) => {
        el.classList.remove("over-before", "over-after");
      });
    });
  }
  row.addEventListener("dragover", (event) => {
    if (tab.pinned || dragId == null) return;
    event.preventDefault();
    const rect = row.getBoundingClientRect();
    const after = event.clientY > rect.top + rect.height / 2;
    row.classList.toggle("over-before", !after);
    row.classList.toggle("over-after", after);
  });
  row.addEventListener("dragleave", () => {
    row.classList.remove("over-before", "over-after");
  });
  row.addEventListener("drop", (event) => {
    if (tab.pinned) return;
    event.preventDefault();
    const rect = row.getBoundingClientRect();
    const after = event.clientY > rect.top + rect.height / 2;
    row.classList.remove("over-before", "over-after");
    void onDrop(tab, after);
  });
  return row;
}

/**
 * @param {import("./order.js").TabModel} target
 * @param {boolean} after
 */
async function onDrop(target, after) {
  if (!world || dragId == null || dragId === target.id) return;
  const from = world.tabs.find((tab) => tab.id === dragId);
  if (!from || from.windowId !== target.windowId || from.pinned) return;
  const fromId = dragId;
  dragId = null;
  const next = moveTab(world.tabs, world.groups, fromId, target.index + (after ? 1 : 0));
  await applyAndCommit(next, "Moved tab.", "layout");
}

/**
 * @param {{ tabs: import("./order.js").TabModel[], groups: import("./order.js").GroupModel[] }} next
 * @param {string} message
 * @param {"layout" | "collapse"} kind
 */
async function applyAndCommit(next, message, kind) {
  if (!world) return;
  if (layoutSignature(world.tabs, world.groups) === layoutSignature(next.tabs, next.groups)) {
    setStatus("Already arranged that way.");
    return;
  }
  try {
    await pushUndo({ tabs: world.tabs, groups: world.groups });
    const result = kind === "collapse" ? await commitCollapse(next.groups) : await commit(next.tabs, next.groups);
    await refresh();
    const extra = result.warnings[0] ? " " + result.warnings[0] : "";
    setStatus(message + extra);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "Couldn't update tabs.");
  }
}

async function refresh() {
  const [next, count] = await Promise.all([loadWorld(), undoCount()]);
  world = next;
  undos = count;
  render();
}

/**
 * @param {Partial<import("./order.js").Settings>} patch
 */
async function patchSettings(patch) {
  if (!world) return;
  world = { ...world, settings: { ...world.settings, ...patch } };
  await saveSettings(world.settings);
  render();
}

function onlyId() {
  if (!world || world.settings.scope === "all") return null;
  return world.currentWindowId;
}

$("scope-window").addEventListener("click", () => void patchSettings({ scope: "window" }));
$("scope-all").addEventListener("click", () => void patchSettings({ scope: "all" }));
$("match-host").addEventListener("click", () => void patchSettings({ match: "host" }));
$("match-root").addEventListener("click", () => void patchSettings({ match: "root" }));
$("match-activity").addEventListener("click", () => void patchSettings({ match: "activity" }));
$("order-az").addEventListener("click", () => void patchSettings({ domainSort: "az" }));
$("order-count").addEventListener("click", () => void patchSettings({ domainSort: "count" }));
$("pin-toggle").addEventListener("click", () => {
  if (world) void patchSettings({ keepPinned: !world.settings.keepPinned });
});
$("collapse-toggle").addEventListener("click", () => {
  if (world) void patchSettings({ collapse: !world.settings.collapse });
});
$("min-dec").addEventListener("click", () => {
  if (world) void patchSettings({ minGroup: Math.max(1, world.settings.minGroup - 1) });
});
$("min-inc").addEventListener("click", () => {
  if (world) void patchSettings({ minGroup: Math.min(8, world.settings.minGroup + 1) });
});

$("group").addEventListener("click", () => {
  if (!world) return;
  const next = applyGroup(world.tabs, world.groups, world.settings, onlyId());
  const noun = matchNoun(world.settings.match, next.grouped);
  const message =
    next.grouped === 0
      ? "Put matching tabs together. None had enough tabs to group."
      : `Grouped ${next.grouped} ${noun}.${next.loose ? " " + next.loose + " left loose." : ""}`;
  void applyAndCommit(next, message, "layout");
});

$("sort").addEventListener("click", () => {
  if (!world) return;
  const next = applySort(world.tabs, world.groups, "domain", world.settings, onlyId());
  void applyAndCommit(next, `Sorted by ${matchNoun(world.settings.match, 2)}.`, "layout");
});

$("by-title").addEventListener("click", () => {
  if (!world) return;
  const next = applySort(world.tabs, world.groups, "title", world.settings, onlyId());
  void applyAndCommit(next, "Sorted by title.", "layout");
});

$("ungroup").addEventListener("click", () => {
  if (!world) return;
  const next = applyUngroup(world.tabs, world.groups, onlyId());
  void applyAndCommit(next, "Cleared groups.", "layout");
});

$("collapse").addEventListener("click", () => {
  if (!world) return;
  const only = onlyId();
  const inScope = world.groups.filter((group) => only == null || group.windowId === only);
  if (!inScope.length) {
    setStatus("No groups yet.");
    return;
  }
  const collapsed = !inScope.every((group) => group.collapsed);
  const groups = applyCollapse(world.groups, collapsed, only);
  void applyAndCommit(
    { tabs: world.tabs, groups },
    collapsed ? "Collapsed groups." : "Expanded groups.",
    "collapse",
  );
});

undoBtn?.addEventListener("click", () => {
  void (async () => {
    const snap = await popUndo();
    if (!snap) {
      setStatus("Nothing to undo.");
      return;
    }
    try {
      await commit(snap.tabs, snap.groups);
      await refresh();
      setStatus("Undid the last change.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Couldn't undo.");
    }
  })();
});

void refresh().catch((error) => {
  if (stat) stat.textContent = "Couldn't read tabs";
  setStatus(error instanceof Error ? error.message : "Reopen Fold from the toolbar.");
});
