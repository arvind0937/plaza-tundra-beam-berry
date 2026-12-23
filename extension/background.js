import {
  applyCollapse,
  applyGroup,
  applySort,
  applyUngroup,
  layoutSignature,
  normalizeSettings,
} from "./order.js";
import {
  SETTINGS_KEY,
  commit,
  commitCollapse,
  loadSettings,
  loadWorld,
  popUndo,
  pushUndo,
  saveSettings,
} from "./chrome-api.js";

chrome.commands.onCommand.addListener((command) => {
  if (command === "sort-domain") void runCommand("sort");
  if (command === "group-domain") void runCommand("group");
});

chrome.runtime.onInstalled.addListener(() => {
  void installMenus();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync" || !changes[SETTINGS_KEY]) return;
  void syncMenuChecks(normalizeSettings(changes[SETTINGS_KEY].newValue));
});

chrome.contextMenus.onClicked.addListener((info) => {
  void onMenu(String(info.menuItemId));
});

/** Right-click the page, a link, or the Fold icon. */
const CONTEXTS = /** @type {chrome.contextMenus.ContextType[]} */ (["all", "action"]);

async function installMenus() {
  await chrome.contextMenus.removeAll();
  const settings = await loadSettings();
  await add({ id: "fold", title: "Fold", contexts: CONTEXTS });
  await add({ id: "group", parentId: "fold", title: "Group by domain", contexts: CONTEXTS });
  await add({ id: "sort", parentId: "fold", title: "Sort by domain", contexts: CONTEXTS });
  await add({ id: "title", parentId: "fold", title: "Sort by title", contexts: CONTEXTS });
  await add({ id: "ungroup", parentId: "fold", title: "Ungroup", contexts: CONTEXTS });
  await add({ id: "collapse", parentId: "fold", title: "Collapse groups", contexts: CONTEXTS });
  await add({ id: "expand", parentId: "fold", title: "Expand groups", contexts: CONTEXTS });
  await add({ id: "undo", parentId: "fold", title: "Undo", contexts: CONTEXTS });
  await add({ id: "fold-scope", parentId: "fold", title: "Scope", contexts: CONTEXTS });
  await add({
    id: "scope-window",
    parentId: "fold-scope",
    title: "This window",
    type: "radio",
    checked: settings.scope !== "all",
    contexts: CONTEXTS,
  });
  await add({
    id: "scope-all",
    parentId: "fold-scope",
    title: "All windows",
    type: "radio",
    checked: settings.scope === "all",
    contexts: CONTEXTS,
  });
  await add({ id: "fold-match", parentId: "fold", title: "Match", contexts: CONTEXTS });
  await add({
    id: "match-host",
    parentId: "fold-match",
    title: "Site",
    type: "radio",
    checked: settings.match === "host",
    contexts: CONTEXTS,
  });
  await add({
    id: "match-root",
    parentId: "fold-match",
    title: "Root domain",
    type: "radio",
    checked: settings.match === "root",
    contexts: CONTEXTS,
  });
  await add({
    id: "match-activity",
    parentId: "fold-match",
    title: "Activity",
    type: "radio",
    checked: settings.match === "activity",
    contexts: CONTEXTS,
  });
}

/**
 * @param {chrome.contextMenus.CreateProperties} props
 */
function add(props) {
  return chrome.contextMenus.create(props);
}

/**
 * @param {ReturnType<typeof normalizeSettings>} settings
 */
async function syncMenuChecks(settings) {
  const checks = [
    ["scope-window", settings.scope !== "all"],
    ["scope-all", settings.scope === "all"],
    ["match-host", settings.match === "host"],
    ["match-root", settings.match === "root"],
    ["match-activity", settings.match === "activity"],
  ];
  await Promise.all(
    checks.map(([id, checked]) => chrome.contextMenus.update(String(id), { checked: !!checked }).catch(() => {})),
  );
}

/**
 * Shortcuts always affect the last focused normal window,
 * even if the saved scope is all windows.
 * @param {"sort" | "group"} kind
 */
async function runCommand(kind) {
  const world = await loadWorld();
  const settings = { ...world.settings, scope: "window" };
  const next =
    kind === "sort"
      ? applySort(world.tabs, world.groups, "domain", settings, world.currentWindowId)
      : applyGroup(world.tabs, world.groups, settings, world.currentWindowId);
  await commitIfChanged(world, next);
}

/**
 * @param {string} id
 */
async function onMenu(id) {
  if (id === "scope-window" || id === "scope-all" || id.startsWith("match-")) {
    const settings = await loadSettings();
    if (id === "scope-window" || id === "scope-all") {
      await saveSettings({ ...settings, scope: id === "scope-all" ? "all" : "window" });
      return;
    }
    const match = id === "match-root" ? "root" : id === "match-activity" ? "activity" : "host";
    await saveSettings({ ...settings, match });
    return;
  }

  if (id === "undo") {
    const snap = await popUndo();
    if (snap) await commit(snap.tabs, snap.groups);
    return;
  }

  const world = await loadWorld();
  const only = world.settings.scope === "all" ? null : world.currentWindowId;
  if (id === "collapse" || id === "expand") {
    const groups = applyCollapse(world.groups, id === "collapse", only);
    if (layoutSignature(world.tabs, world.groups) === layoutSignature(world.tabs, groups)) return;
    await pushUndo({ tabs: world.tabs, groups: world.groups });
    await commitCollapse(groups);
    return;
  }

  const next =
    id === "group"
      ? applyGroup(world.tabs, world.groups, world.settings, only)
      : id === "sort"
        ? applySort(world.tabs, world.groups, "domain", world.settings, only)
        : id === "title"
          ? applySort(world.tabs, world.groups, "title", world.settings, only)
          : id === "ungroup"
            ? applyUngroup(world.tabs, world.groups, only)
            : null;
  if (!next) return;
  await commitIfChanged(world, next);
}

/**
 * @param {Awaited<ReturnType<typeof loadWorld>>} world
 * @param {{ tabs: any[], groups: any[] }} next
 */
async function commitIfChanged(world, next) {
  if (layoutSignature(world.tabs, world.groups) === layoutSignature(next.tabs, next.groups)) return;
  await pushUndo({ tabs: world.tabs, groups: world.groups });
  await commit(next.tabs, next.groups);
}
