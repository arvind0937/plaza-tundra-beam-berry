import { normalizeSettings } from "./order.js";

const UNDO_KEY = "foldUndo";
export const SETTINGS_KEY = "foldSettings";

/**
 * @param {chrome.tabs.Tab} tab
 */
function toTab(tab) {
  return {
    id: /** @type {number} */ (tab.id),
    windowId: /** @type {number} */ (tab.windowId),
    index: tab.index,
    pinned: !!tab.pinned,
    title: tab.title || tab.url || "Untitled",
    url: tab.url || tab.pendingUrl || "",
    groupId: typeof tab.groupId === "number" ? tab.groupId : -1,
    active: !!tab.active,
    favIconUrl: tab.favIconUrl || "",
  };
}

/**
 * @param {chrome.tabGroups.TabGroup} group
 */
function toGroup(group) {
  return {
    id: group.id,
    windowId: group.windowId,
    title: group.title || "",
    color: group.color || "grey",
    collapsed: !!group.collapsed,
  };
}

export async function loadSettings() {
  const bag = await chrome.storage.sync.get(SETTINGS_KEY);
  return normalizeSettings(bag[SETTINGS_KEY]);
}

/**
 * @param {ReturnType<typeof normalizeSettings>} settings
 */
export async function saveSettings(settings) {
  await chrome.storage.sync.set({ [SETTINGS_KEY]: settings });
}

export async function loadWorld() {
  const [settings, wins, current, groups] = await Promise.all([
    loadSettings(),
    chrome.windows.getAll({ populate: true, windowTypes: ["normal"] }),
    chrome.windows.getLastFocused({ windowTypes: ["normal"] }),
    chrome.tabGroups.query({}),
  ]);

  /** @type {ReturnType<typeof toTab>[]} */
  const tabs = [];
  /** @type {{ id: number, focused: boolean }[]} */
  const windows = [];
  for (const win of wins) {
    if (typeof win.id !== "number") continue;
    windows.push({ id: win.id, focused: win.id === current.id });
    for (const tab of win.tabs || []) {
      if (typeof tab.id !== "number" || tab.id < 0) continue;
      tabs.push(toTab(tab));
    }
  }

  const windowIds = new Set(windows.map((win) => win.id));
  return {
    settings,
    windows,
    currentWindowId: typeof current.id === "number" ? current.id : windows[0]?.id ?? 0,
    tabs,
    groups: groups.filter((group) => windowIds.has(group.windowId)).map(toGroup),
  };
}

/**
 * @param {{ tabs: any[], groups: any[] }} snap
 */
export async function pushUndo(snap) {
  const bag = await chrome.storage.session.get(UNDO_KEY);
  const stack = Array.isArray(bag[UNDO_KEY]) ? bag[UNDO_KEY] : [];
  stack.push({
    tabs: snap.tabs.map((tab) => ({
      id: tab.id,
      windowId: tab.windowId,
      index: tab.index,
      pinned: !!tab.pinned,
      title: tab.title,
      url: tab.url,
      groupId: tab.groupId,
      active: !!tab.active,
    })),
    groups: snap.groups.map((group) => ({ ...group })),
  });
  while (stack.length > 12) stack.shift();
  await chrome.storage.session.set({ [UNDO_KEY]: stack });
}

export async function popUndo() {
  const bag = await chrome.storage.session.get(UNDO_KEY);
  const stack = Array.isArray(bag[UNDO_KEY]) ? bag[UNDO_KEY] : [];
  const snap = stack.pop() || null;
  await chrome.storage.session.set({ [UNDO_KEY]: stack });
  return snap;
}

export async function undoCount() {
  const bag = await chrome.storage.session.get(UNDO_KEY);
  return Array.isArray(bag[UNDO_KEY]) ? bag[UNDO_KEY].length : 0;
}

/**
 * @param {number[]} ids
 * @returns {Promise<void>}
 */
async function ungroupIds(ids) {
  if (!ids.length) return;
  try {
    await chrome.tabs.ungroup(ids);
  } catch {
    /* Already ungrouped, or an internal page. */
  }
}

/**
 * Rebuild order and groups to match a planned layout.
 * Ungroups first — Chrome moves a whole group if one of its tabs moves.
 * @param {Array<{ id: number, windowId: number, index: number, groupId: number }>} desiredTabs
 * @param {Array<{ id: number, windowId: number, title: string, color: string, collapsed: boolean }>} desiredGroups
 * @returns {Promise<{ warnings: string[] }>}
 */
export async function commit(desiredTabs, desiredGroups) {
  /** @type {string[]} */
  const warnings = [];
  const windowIds = [...new Set(desiredTabs.map((tab) => tab.windowId))];

  for (const windowId of windowIds) {
    let current = [];
    try {
      current = await chrome.tabs.query({ windowId });
    } catch {
      warnings.push("Couldn't read a window.");
      continue;
    }
    const groupedIds = current.filter((tab) => tab.groupId !== -1 && typeof tab.id === "number").map((tab) => tab.id);
    await ungroupIds(/** @type {number[]} */ (groupedIds));

    const alive = new Set(current.map((tab) => tab.id));
    const desiredIds = desiredTabs
      .filter((tab) => tab.windowId === windowId && alive.has(tab.id))
      .sort((a, b) => a.index - b.index)
      .map((tab) => tab.id);
    const currentIds = current.map((tab) => tab.id);
    const same =
      desiredIds.length === currentIds.length && desiredIds.every((id, index) => id === currentIds[index]);
    if (!same && desiredIds.length) {
      try {
        await chrome.tabs.move(desiredIds, { index: 0 });
      } catch {
        warnings.push("Some tabs can't be moved. Internal pages stay put.");
      }
    }
  }

  for (const group of desiredGroups) {
    const ids = desiredTabs
      .filter((tab) => tab.groupId === group.id && tab.windowId === group.windowId)
      .sort((a, b) => a.index - b.index)
      .map((tab) => tab.id);
    if (!ids.length) continue;
    try {
      const groupId = await chrome.tabs.group({
        tabIds: ids,
        createProperties: { windowId: group.windowId },
      });
      await chrome.tabGroups.update(groupId, {
        title: group.title || "",
        color: /** @type {chrome.tabGroups.ColorEnum} */ (group.color || "grey"),
        collapsed: !!group.collapsed,
      });
    } catch {
      warnings.push("Some tabs couldn't be grouped.");
    }
  }

  return { warnings: [...new Set(warnings)] };
}

/**
 * @param {Array<{ id: number, collapsed: boolean }>} groups
 * @returns {Promise<{ warnings: string[] }>}
 */
export async function commitCollapse(groups) {
  /** @type {string[]} */
  const warnings = [];
  for (const group of groups) {
    try {
      await chrome.tabGroups.update(group.id, { collapsed: !!group.collapsed });
    } catch {
      warnings.push("Couldn't update a group.");
    }
  }
  return { warnings: [...new Set(warnings)] };
}
