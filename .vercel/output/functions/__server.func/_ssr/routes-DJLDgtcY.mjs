import { r as __toESM } from "../_runtime.mjs";
import { Wt as require_react, y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as Download, n as Pin, r as GripVertical } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-DJLDgtcY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var WINDOWS = [{
	id: 1,
	title: "Work"
}, {
	id: 2,
	title: "Personal"
}];
var WORK = [
	[
		"Inbox (12) - Gmail",
		"https://mail.google.com/mail/u/0/#inbox",
		true
	],
	[
		"Calendar - Week of Dec 22",
		"https://calendar.google.com/calendar/u/0/r/week",
		true
	],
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
	["Receipts - Gmail", "https://mail.google.com/mail/u/0/#inbox/receipts"]
];
var PERSONAL = [
	["USB-C cable - Amazon", "https://www.amazon.com/s?k=usb-c-cable"],
	["Tab (interface) - Wikipedia", "https://en.wikipedia.org/wiki/Tab_(interface)"],
	["Weeknight pasta - YouTube", "https://www.youtube.com/watch?v=pasta"],
	["Town Square - Google Maps", "https://maps.google.com/maps?q=Town+Square"],
	["Order 112-3 - Amazon", "https://www.amazon.com/gp/css/order-history"],
	["r/chrome - Reddit", "https://www.reddit.com/r/chrome/"],
	["The Bear - Netflix", "https://www.netflix.com/watch/thebear"],
	["Saved - Reddit", "https://www.reddit.com/user/me/saved"]
];
function expand(rows, windowId, startId, activeOffset) {
	return rows.map((row, index) => ({
		id: startId + index,
		windowId,
		index,
		pinned: row[2] === true,
		title: row[0],
		url: row[1],
		groupId: -1,
		active: index === activeOffset
	}));
}
function seedTabs() {
	return [...expand(WORK, 1, 1, 2), ...expand(PERSONAL, 2, 100, 0)];
}
/**
* Pure tab layout. Shared by the Chrome extension and the in-browser studio.
* No chrome.* calls here.
*/
/**
* @typedef {"host" | "root" | "activity"} MatchMode
* @typedef {"az" | "count"} DomainSort
* @typedef {"window" | "all"} Scope
* @typedef {"domain" | "title"} SortMode
* @typedef {{
*   keepPinned: boolean,
*   minGroup: number,
*   match: MatchMode,
*   domainSort: DomainSort,
*   collapse: boolean,
*   scope: Scope
* }} Settings
* @typedef {{
*   id: number,
*   windowId: number,
*   index: number,
*   pinned: boolean,
*   title: string,
*   url: string,
*   groupId: number,
*   active?: boolean,
*   favIconUrl?: string
* }} TabModel
* @typedef {{
*   id: number,
*   windowId: number,
*   title: string,
*   color: string,
*   collapsed: boolean
* }} GroupModel
* @typedef {{ type: "tab", tab: TabModel } | { type: "group", group: GroupModel, tabs: TabModel[] }} Block
*/
var GROUP_COLORS = Object.freeze([
	"grey",
	"blue",
	"red",
	"yellow",
	"green",
	"pink",
	"purple",
	"cyan"
]);
/** @type {Settings} */
var DEFAULT_SETTINGS = Object.freeze({
	keepPinned: true,
	minGroup: 2,
	match: "host",
	domainSort: "az",
	collapse: false,
	scope: "window"
});
var MULTI_PART_SUFFIX = /* @__PURE__ */ new Set([
	"co.uk",
	"org.uk",
	"ac.uk",
	"gov.uk",
	"com.au",
	"net.au",
	"org.au",
	"co.in",
	"com.br",
	"co.jp",
	"co.za",
	"com.sg",
	"co.nz",
	"com.tr",
	"com.mx",
	"github.io",
	"vercel.app",
	"netlify.app",
	"pages.dev",
	"herokuapp.com",
	"web.app"
]);
/**
* @param {unknown} raw
* @returns {Settings}
*/
function normalizeSettings(raw) {
	const source = raw && typeof raw === "object" ? raw : {};
	const min = Number(source.minGroup);
	return {
		keepPinned: source.keepPinned !== false,
		minGroup: Number.isFinite(min) ? Math.min(8, Math.max(1, Math.round(min))) : DEFAULT_SETTINGS.minGroup,
		match: source.match === "root" ? "root" : source.match === "activity" ? "activity" : "host",
		domainSort: source.domainSort === "count" ? "count" : "az",
		collapse: source.collapse === true,
		scope: source.scope === "all" ? "all" : "window"
	};
}
/**
* @param {string} url
* @returns {string}
*/
function hostname(url) {
	try {
		const parsed = new URL(url);
		if (parsed.protocol === "file:") return "local files";
		if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return parsed.protocol.replace(":", "") || "other";
		return parsed.hostname.replace(/^www\./i, "").toLowerCase();
	} catch {
		return "";
	}
}
/**
* @param {string} host
* @returns {boolean}
*/
function isIpv4(host) {
	return /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
}
/**
* @param {string} host
* @returns {string}
*/
function rootDomain(host) {
	if (!host) return "other";
	if (host === "localhost" || host.includes(":") || isIpv4(host) || !host.includes(".")) return host;
	const parts = host.split(".").filter(Boolean);
	if (parts.length <= 2) return parts.join(".");
	const last2 = parts.slice(-2).join(".");
	if (MULTI_PART_SUFFIX.has(last2)) return parts.slice(-3).join(".");
	return last2;
}
/**
* Known sites. Activity match folds every host in a row into one named group.
* Site match keeps them separate and uses the short product name.
* @type {Array<{ id: string, name: string, hosts: Array<[string, string]> }>}
*/
var CATALOG = [
	{
		id: "code-review",
		name: "Code review",
		hosts: [
			["github.com", "GitHub"],
			["gitlab.com", "GitLab"],
			["bitbucket.org", "Bitbucket"],
			["codeberg.org", "Codeberg"],
			["git.sr.ht", "SourceHut"],
			["reviewable.io", "Reviewable"],
			["gerrit.googlesource.com", "Gerrit"],
			["dev.azure.com", "Azure DevOps"]
		]
	},
	{
		id: "builds",
		name: "Builds",
		hosts: [
			["circleci.com", "CircleCI"],
			["buildkite.com", "Buildkite"],
			["travis-ci.com", "Travis CI"],
			["app.travis-ci.com", "Travis CI"]
		]
	},
	{
		id: "packages",
		name: "Packages",
		hosts: [
			["npmjs.com", "npm"],
			["pypi.org", "PyPI"],
			["crates.io", "crates.io"],
			["rubygems.org", "RubyGems"],
			["hub.docker.com", "Docker Hub"],
			["pkg.go.dev", "pkg.go.dev"]
		]
	},
	{
		id: "errors",
		name: "Errors",
		hosts: [
			["sentry.io", "Sentry"],
			["datadoghq.com", "Datadog"],
			["grafana.com", "Grafana"],
			["pagerduty.com", "PagerDuty"],
			["newrelic.com", "New Relic"]
		]
	},
	{
		id: "cloud",
		name: "Cloud",
		hosts: [
			["console.aws.amazon.com", "AWS"],
			["console.cloud.google.com", "Google Cloud"],
			["portal.azure.com", "Azure"],
			["cloudflare.com", "Cloudflare"],
			["vercel.com", "Vercel"],
			["netlify.com", "Netlify"],
			["railway.app", "Railway"],
			["render.com", "Render"]
		]
	},
	{
		id: "mail",
		name: "Mail",
		hosts: [
			["mail.google.com", "Gmail"],
			["outlook.office.com", "Outlook"],
			["outlook.live.com", "Outlook"],
			["mail.yahoo.com", "Yahoo Mail"],
			["proton.me", "Proton"],
			["app.fastmail.com", "Fastmail"],
			["app.hey.com", "HEY"]
		]
	},
	{
		id: "calendar",
		name: "Calendar",
		hosts: [["calendar.google.com", "Calendar"]]
	},
	{
		id: "docs",
		name: "Docs",
		hosts: [
			["docs.google.com", "Google Docs"],
			["office.com", "Office"],
			["sharepoint.com", "SharePoint"]
		]
	},
	{
		id: "files",
		name: "Files",
		hosts: [
			["drive.google.com", "Drive"],
			["dropbox.com", "Dropbox"],
			["box.com", "Box"],
			["onedrive.live.com", "OneDrive"]
		]
	},
	{
		id: "design",
		name: "Design",
		hosts: [
			["figma.com", "Figma"],
			["canva.com", "Canva"],
			["sketch.com", "Sketch"],
			["framer.com", "Framer"],
			["miro.com", "Miro"],
			["whimsical.com", "Whimsical"],
			["lucid.app", "Lucid"]
		]
	},
	{
		id: "chat",
		name: "Chat",
		hosts: [
			["slack.com", "Slack"],
			["teams.microsoft.com", "Teams"],
			["discord.com", "Discord"],
			["web.whatsapp.com", "WhatsApp"],
			["web.telegram.org", "Telegram"],
			["chat.google.com", "Google Chat"],
			["messenger.com", "Messenger"]
		]
	},
	{
		id: "meetings",
		name: "Meetings",
		hosts: [
			["meet.google.com", "Meet"],
			["zoom.us", "Zoom"],
			["whereby.com", "Whereby"],
			["webex.com", "Webex"]
		]
	},
	{
		id: "tasks",
		name: "Tasks",
		hosts: [
			["linear.app", "Linear"],
			["atlassian.net", "Jira"],
			["asana.com", "Asana"],
			["trello.com", "Trello"],
			["clickup.com", "ClickUp"],
			["shortcut.com", "Shortcut"],
			["height.app", "Height"],
			["monday.com", "Monday"],
			["todoist.com", "Todoist"]
		]
	},
	{
		id: "notes",
		name: "Notes",
		hosts: [
			["notion.so", "Notion"],
			["evernote.com", "Evernote"],
			["roamresearch.com", "Roam"],
			["craft.do", "Craft"],
			["coda.io", "Coda"]
		]
	},
	{
		id: "video",
		name: "Video",
		hosts: [
			["youtube.com", "YouTube"],
			["youtu.be", "YouTube"],
			["vimeo.com", "Vimeo"],
			["loom.com", "Loom"],
			["twitch.tv", "Twitch"]
		]
	},
	{
		id: "music",
		name: "Music",
		hosts: [
			["music.youtube.com", "YouTube Music"],
			["spotify.com", "Spotify"],
			["soundcloud.com", "SoundCloud"]
		]
	},
	{
		id: "shopping",
		name: "Shopping",
		hosts: [
			["amazon.com", "Amazon"],
			["amazon.co.uk", "Amazon"],
			["amazon.de", "Amazon"],
			["amazon.in", "Amazon"],
			["amazon.ae", "Amazon"],
			["amazon.ca", "Amazon"],
			["ebay.com", "eBay"],
			["etsy.com", "Etsy"]
		]
	},
	{
		id: "reference",
		name: "Reference",
		hosts: [
			["stackoverflow.com", "Stack Overflow"],
			["stackexchange.com", "Stack Exchange"],
			["wikipedia.org", "Wikipedia"],
			["developer.mozilla.org", "MDN"],
			["devdocs.io", "DevDocs"]
		]
	},
	{
		id: "reading",
		name: "Reading",
		hosts: [["medium.com", "Medium"], ["substack.com", "Substack"]]
	},
	{
		id: "news",
		name: "News",
		hosts: [
			["news.ycombinator.com", "Hacker News"],
			["bbc.com", "BBC"],
			["bbc.co.uk", "BBC"],
			["reuters.com", "Reuters"],
			["theverge.com", "The Verge"]
		]
	},
	{
		id: "social",
		name: "Social",
		hosts: [
			["reddit.com", "Reddit"],
			["x.com", "X"],
			["twitter.com", "X"],
			["linkedin.com", "LinkedIn"],
			["instagram.com", "Instagram"],
			["facebook.com", "Facebook"],
			["threads.net", "Threads"],
			["bsky.app", "Bluesky"]
		]
	},
	{
		id: "entertainment",
		name: "Entertainment",
		hosts: [
			["netflix.com", "Netflix"],
			["primevideo.com", "Prime Video"],
			["disneyplus.com", "Disney+"],
			["hulu.com", "Hulu"],
			["max.com", "Max"],
			["crunchyroll.com", "Crunchyroll"]
		]
	},
	{
		id: "maps",
		name: "Maps",
		hosts: [
			["maps.google.com", "Maps"],
			["maps.apple.com", "Apple Maps"],
			["openstreetmap.org", "OpenStreetMap"]
		]
	},
	{
		id: "ai",
		name: "AI",
		hosts: [
			["chatgpt.com", "ChatGPT"],
			["chat.openai.com", "ChatGPT"],
			["claude.ai", "Claude"],
			["grok.com", "Grok"],
			["gemini.google.com", "Gemini"],
			["perplexity.ai", "Perplexity"],
			["poe.com", "Poe"]
		]
	}
];
/** @type {Map<string, { activity: string, product: string }>} */
var HOSTS = /* @__PURE__ */ new Map();
/** @type {Map<string, string>} */
var ACTIVITY_NAMES = /* @__PURE__ */ new Map();
for (const row of CATALOG) {
	ACTIVITY_NAMES.set(row.id, row.name);
	for (const [host, product] of row.hosts) HOSTS.set(host, {
		activity: row.id,
		product
	});
}
/**
* @param {string} host
* @returns {{ activity: string, product: string } | null}
*/
function lookupHost(host) {
	let cursor = host;
	while (cursor) {
		const hit = HOSTS.get(cursor);
		if (hit) return hit;
		const dot = cursor.indexOf(".");
		if (dot === -1) break;
		cursor = cursor.slice(dot + 1);
	}
	return null;
}
/**
* @param {string} key
* @param {MatchMode} match
* @returns {string}
*/
function groupLabel(key, match) {
	if (match === "activity") return ACTIVITY_NAMES.get(key) || lookupHost(key)?.product || key;
	return lookupHost(key)?.product || key;
}
/**
* @param {string} url
* @param {MatchMode} match
* @returns {string}
*/
function labelFor(url, match) {
	return groupLabel(domainKey(url, match), match);
}
/**
* @param {MatchMode} match
* @param {number} count
* @returns {string}
*/
function matchNoun(match, count) {
	const one = count === 1;
	if (match === "activity") return one ? "activity" : "activities";
	if (match === "root") return one ? "root domain" : "root domains";
	return one ? "site" : "sites";
}
/**
* @param {string} url
* @param {MatchMode} match
* @returns {string}
*/
function domainKey(url, match) {
	const host = hostname(url);
	if (!host) return "other";
	if (match === "root") return rootDomain(host);
	if (match === "activity") return lookupHost(host)?.activity || host;
	return host;
}
/**
* @param {string} key
* @returns {string}
*/
function colorForKey(key) {
	let hash = 0;
	for (let i = 0; i < key.length; i += 1) hash = hash * 31 + key.charCodeAt(i) >>> 0;
	return GROUP_COLORS[hash % GROUP_COLORS.length] || "grey";
}
/**
* @param {string} url
* @param {MatchMode} match
* @returns {string}
*/
function monogramLetter(url, match) {
	return (labelFor(url, match).trim()[0] || "?").toUpperCase();
}
/**
* @param {TabModel[]} tabs
* @param {MatchMode} match
* @returns {number}
*/
function countDomains(tabs, match) {
	const keys = /* @__PURE__ */ new Set();
	for (const tab of tabs) keys.add(domainKey(tab.url, match));
	return keys.size;
}
/**
* @param {Settings} settings
* @param {string} windowName
* @returns {string}
*/
function describePlan(settings, windowName) {
	const where = settings.scope === "all" ? "All windows" : windowName || "This window";
	const unit = settings.match === "activity" ? "Activities" : settings.match === "root" ? "Root domains" : "Sites";
	const order = settings.domainSort === "count" ? "busiest first" : "A to Z";
	const pin = settings.keepPinned ? "Pinned tabs stay put." : "Pinned tabs sort on the left.";
	const collapse = settings.collapse ? " New groups start collapsed." : "";
	return `${where}. ${unit}, ${order}.${settings.match === "activity" ? " GitHub and GitLab share Code review." : settings.match === "host" ? " Known sites use a short name." : ""} Groups need ${settings.minGroup}+ tabs. ${pin} Sort clears groups.${collapse}`;
}
/**
* @param {TabModel[]} tabs
* @returns {TabModel[]}
*/
function cloneTabs(tabs) {
	return tabs.map((tab) => ({ ...tab }));
}
/**
* @param {GroupModel[]} groups
* @returns {GroupModel[]}
*/
function cloneGroups(groups) {
	return groups.map((group) => ({ ...group }));
}
/**
* @param {TabModel} a
* @param {TabModel} b
* @returns {number}
*/
function byPos(a, b) {
	return a.windowId - b.windowId || a.index - b.index || a.id - b.id;
}
/**
* @param {TabModel[]} tabs
* @param {number | null} onlyWindowId
* @returns {number[]}
*/
function windowIdsOf(tabs, onlyWindowId) {
	/** @type {number[]} */
	const ids = [];
	for (const tab of [...tabs].sort(byPos)) {
		if (onlyWindowId != null && tab.windowId !== onlyWindowId) continue;
		if (!ids.includes(tab.windowId)) ids.push(tab.windowId);
	}
	return ids;
}
/**
* @param {TabModel} a
* @param {TabModel} b
* @param {SortMode} mode
* @param {Settings} settings
* @param {Map<string, number>} counts
* @returns {number}
*/
function compareTabs(a, b, mode, settings, counts) {
	if (mode === "title") return a.title.localeCompare(b.title, void 0, { sensitivity: "base" }) || a.index - b.index || a.id - b.id;
	const ka = domainKey(a.url, settings.match);
	const kb = domainKey(b.url, settings.match);
	if (settings.domainSort === "count") {
		const byCount = (counts.get(kb) || 0) - (counts.get(ka) || 0);
		if (byCount) return byCount;
	}
	return ka.localeCompare(kb) || a.index - b.index || a.id - b.id;
}
/**
* @param {TabModel[]} winTabs
* @param {Settings} settings
* @param {SortMode} mode
* @returns {TabModel[]}
*/
function arrangeWindow(winTabs, settings, mode) {
	const pinned = winTabs.filter((tab) => tab.pinned).sort(byPos);
	const free = winTabs.filter((tab) => !tab.pinned).sort(byPos);
	/**
	* @param {TabModel[]} list
	* @returns {TabModel[]}
	*/
	const sortList = (list) => {
		/** @type {Map<string, number>} */
		const counts = /* @__PURE__ */ new Map();
		for (const tab of list) {
			const key = domainKey(tab.url, settings.match);
			counts.set(key, (counts.get(key) || 0) + 1);
		}
		return [...list].sort((a, b) => compareTabs(a, b, mode, settings, counts));
	};
	return [...settings.keepPinned ? pinned : sortList(pinned), ...sortList(free)];
}
/**
* @param {TabModel[]} tabs
* @param {GroupModel[]} groups
* @returns {number}
*/
function nextGroupSeq(tabs, groups) {
	let max = 0;
	for (const tab of tabs) if (tab.groupId > max) max = tab.groupId;
	for (const group of groups) if (group.id > max) max = group.id;
	return max + 1;
}
/**
* @param {TabModel[]} tabs
* @param {GroupModel[]} groups
* @param {SortMode} mode
* @param {Settings} settings
* @param {number | null} onlyWindowId
* @returns {{ tabs: TabModel[], groups: GroupModel[] }}
*/
function applySort(tabs, groups, mode, settings, onlyWindowId) {
	const next = cloneTabs(tabs);
	for (const windowId of windowIdsOf(next, onlyWindowId)) arrangeWindow(next.filter((tab) => tab.windowId === windowId), settings, mode).forEach((tab, index) => {
		tab.index = index;
		tab.groupId = -1;
	});
	const live = new Set(next.map((tab) => tab.groupId));
	return {
		tabs: next.sort(byPos),
		groups: cloneGroups(groups).filter((group) => live.has(group.id))
	};
}
/**
* @param {number[]} ids
* @returns {string}
*/
function idKey(ids) {
	return [...ids].sort((a, b) => a - b).join(",");
}
/**
* @param {TabModel[]} tabs
* @param {GroupModel[]} groups
* @param {Settings} settings
* @param {number | null} onlyWindowId
* @returns {{ tabs: TabModel[], groups: GroupModel[], grouped: number, loose: number }}
*/
function applyGroup(tabs, groups, settings, onlyWindowId) {
	const next = cloneTabs(tabs);
	const prevGroups = cloneGroups(groups);
	/** @type {GroupModel[]} */
	const made = [];
	let seq = nextGroupSeq(next, prevGroups);
	let loose = 0;
	const touched = new Set(windowIdsOf(next, onlyWindowId));
	for (const windowId of touched) {
		const arranged = arrangeWindow(next.filter((tab) => tab.windowId === windowId), settings, "domain");
		arranged.forEach((tab, index) => {
			tab.index = index;
			tab.groupId = -1;
		});
		const freeStart = arranged.findIndex((tab) => !tab.pinned);
		let cursor = freeStart === -1 ? arranged.length : freeStart;
		while (cursor < arranged.length) {
			const key = domainKey(arranged[cursor].url, settings.match);
			let end = cursor + 1;
			while (end < arranged.length && domainKey(arranged[end].url, settings.match) === key) end += 1;
			const members = arranged.slice(cursor, end);
			if (members.length < settings.minGroup) loose += members.length;
			else {
				const memberKey = idKey(members.map((tab) => tab.id));
				const reuse = prevGroups.find((group) => {
					if (group.windowId !== windowId) return false;
					const previous = tabs.filter((tab) => tab.groupId === group.id && tab.windowId === windowId);
					return idKey(previous.map((tab) => tab.id)) === memberKey && previous.length > 0;
				});
				const id = reuse ? reuse.id : seq++;
				for (const tab of members) tab.groupId = id;
				made.push({
					id,
					windowId,
					title: groupLabel(key, settings.match),
					color: colorForKey(key),
					collapsed: reuse ? reuse.collapsed : settings.collapse
				});
			}
			cursor = end;
		}
	}
	const kept = prevGroups.filter((group) => !touched.has(group.windowId) && next.some((tab) => tab.groupId === group.id));
	return {
		tabs: next.sort(byPos),
		groups: [...kept, ...made],
		grouped: made.length,
		loose
	};
}
/**
* @param {TabModel[]} tabs
* @param {GroupModel[]} groups
* @param {number | null} onlyWindowId
* @returns {{ tabs: TabModel[], groups: GroupModel[] }}
*/
function applyUngroup(tabs, groups, onlyWindowId) {
	const next = cloneTabs(tabs).map((tab) => {
		if (onlyWindowId != null && tab.windowId !== onlyWindowId) return tab;
		return {
			...tab,
			groupId: -1
		};
	});
	return {
		tabs: next,
		groups: cloneGroups(groups).filter((group) => next.some((tab) => tab.groupId === group.id))
	};
}
/**
* @param {TabModel[]} tabs
* @param {GroupModel[]} groups
* @param {number} groupId
* @returns {{ tabs: TabModel[], groups: GroupModel[] }}
*/
function ungroupOne(tabs, groups, groupId) {
	return {
		tabs: cloneTabs(tabs).map((tab) => tab.groupId === groupId ? {
			...tab,
			groupId: -1
		} : tab),
		groups: cloneGroups(groups).filter((group) => group.id !== groupId)
	};
}
/**
* @param {GroupModel[]} groups
* @param {boolean} collapsed
* @param {number | null} onlyWindowId
* @returns {GroupModel[]}
*/
function applyCollapse(groups, collapsed, onlyWindowId) {
	return cloneGroups(groups).map((group) => {
		if (onlyWindowId != null && group.windowId !== onlyWindowId) return group;
		return {
			...group,
			collapsed
		};
	});
}
/**
* @param {GroupModel[]} groups
* @param {number} groupId
* @returns {GroupModel[]}
*/
function toggleGroup(groups, groupId) {
	return groups.map((group) => group.id === groupId ? {
		...group,
		collapsed: !group.collapsed
	} : { ...group });
}
/**
* @param {TabModel[]} tabs
* @param {GroupModel[]} groups
* @param {number} tabId
* @param {number} toIndex
* @returns {{ tabs: TabModel[], groups: GroupModel[] }}
*/
function moveTab(tabs, groups, tabId, toIndex) {
	const source = tabs.find((tab) => tab.id === tabId);
	if (!source || source.pinned) return {
		tabs: cloneTabs(tabs),
		groups: cloneGroups(groups)
	};
	const next = cloneTabs(tabs);
	const moving = next.find((tab) => tab.id === tabId);
	if (!moving) return {
		tabs: next,
		groups: cloneGroups(groups)
	};
	const win = next.filter((tab) => tab.windowId === moving.windowId).sort(byPos);
	const from = win.findIndex((tab) => tab.id === tabId);
	const pinCount = win.filter((tab) => tab.pinned).length;
	const without = win.filter((tab) => tab.id !== tabId);
	let insertAt = toIndex;
	if (from < toIndex) insertAt = toIndex - 1;
	insertAt = Math.max(pinCount, Math.min(insertAt, without.length));
	const prev = without[insertAt - 1];
	const target = without[insertAt];
	let groupId = -1;
	const prevGroup = prev && !prev.pinned ? prev.groupId : -1;
	const targetGroup = target && !target.pinned ? target.groupId : -1;
	if (prevGroup !== -1 && targetGroup !== -1 && prevGroup !== targetGroup) groupId = -1;
	else if (targetGroup !== -1) groupId = targetGroup;
	else if (prevGroup !== -1) groupId = prevGroup;
	const placed = {
		...moving,
		groupId
	};
	without.splice(insertAt, 0, placed);
	without.forEach((tab, index) => {
		tab.index = index;
	});
	const merged = [...next.filter((tab) => tab.windowId !== moving.windowId), ...without].sort(byPos);
	return {
		tabs: merged,
		groups: cloneGroups(groups).filter((group) => merged.some((tab) => tab.groupId === group.id))
	};
}
/**
* @param {TabModel[]} tabs
* @param {GroupModel[]} groups
* @param {number} windowId
* @returns {Block[]}
*/
function blocksForWindow(tabs, groups, windowId) {
	const list = tabs.filter((tab) => tab.windowId === windowId).sort(byPos);
	/** @type {Map<number, GroupModel>} */
	const byId = new Map(groups.map((group) => [group.id, group]));
	/** @type {Block[]} */
	const blocks = [];
	let index = 0;
	while (index < list.length) {
		const tab = list[index];
		if (!tab) break;
		const group = tab.groupId !== -1 ? byId.get(tab.groupId) : void 0;
		if (group) {
			/** @type {TabModel[]} */
			const members = [];
			const groupId = tab.groupId;
			while (index < list.length && list[index]?.groupId === groupId) {
				const member = list[index];
				if (member) members.push(member);
				index += 1;
			}
			blocks.push({
				type: "group",
				group,
				tabs: members
			});
		} else {
			blocks.push({
				type: "tab",
				tab
			});
			index += 1;
		}
	}
	return blocks;
}
/**
* @param {TabModel[]} tabs
* @param {GroupModel[]} groups
* @returns {string}
*/
function layoutSignature(tabs, groups) {
	return `${[...tabs].sort((a, b) => a.id - b.id).map((tab) => `${tab.id}.${tab.windowId}.${tab.index}.${tab.groupId}`).join("|")}#${[...groups].sort((a, b) => a.id - b.id).map((group) => `${group.id}.${group.windowId}.${group.collapsed ? 1 : 0}.${group.title}.${group.color}`).join("|")}`;
}
var GROUP_DOT = {
	grey: "bg-group-grey",
	blue: "bg-group-blue",
	red: "bg-group-red",
	yellow: "bg-group-yellow",
	green: "bg-group-green",
	pink: "bg-group-pink",
	purple: "bg-group-purple",
	cyan: "bg-group-cyan"
};
var GROUP_EDGE = {
	grey: "border-group-grey",
	blue: "border-group-blue",
	red: "border-group-red",
	yellow: "border-group-yellow",
	green: "border-group-green",
	pink: "border-group-pink",
	purple: "border-group-purple",
	cyan: "border-group-cyan"
};
function Studio() {
	const [settings, setSettings] = (0, import_react.useState)({ ...DEFAULT_SETTINGS });
	const [tabs, setTabs] = (0, import_react.useState)(() => seedTabs());
	const [groups, setGroups] = (0, import_react.useState)([]);
	const [past, setPast] = (0, import_react.useState)([]);
	const [status, setStatus] = (0, import_react.useState)("Sample desk. These tabs are not yours.");
	const [focused, setFocused] = (0, import_react.useState)(1);
	const [over, setOver] = (0, import_react.useState)(null);
	const listRef = (0, import_react.useRef)(null);
	const flips = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const dragId = (0, import_react.useRef)(null);
	const skipSave = (0, import_react.useRef)(true);
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem("fold-settings");
			if (raw) setSettings(normalizeSettings(JSON.parse(raw)));
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		if (skipSave.current) {
			skipSave.current = false;
			return;
		}
		localStorage.setItem("fold-settings", JSON.stringify(settings));
	}, [settings]);
	(0, import_react.useLayoutEffect)(() => {
		const root = listRef.current;
		if (!root) return;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const next = /* @__PURE__ */ new Map();
		for (const node of root.querySelectorAll("[data-flip]")) {
			const id = node.dataset.flip;
			if (!id) continue;
			const box = node.getBoundingClientRect();
			const prev = flips.current.get(id);
			if (prev && !reduce) {
				const dy = prev.top - box.top;
				if (Math.abs(dy) > 1) node.animate([{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }], {
					duration: 250,
					easing: "cubic-bezier(0.22, 1, 0.36, 1)"
				});
			}
			next.set(id, box);
		}
		flips.current = next;
	});
	const setDropOver = (next) => {
		setOver((current) => current?.id === next?.id && current?.after === next?.after ? current : next);
	};
	const only = settings.scope === "all" ? null : focused;
	const windowName = WINDOWS.find((win) => win.id === focused)?.title ?? "This window";
	const sites = countDomains(tabs, settings.match);
	const inScope = groups.filter((group) => only == null || group.windowId === only);
	const allCollapsed = inScope.length > 0 && inScope.every((group) => group.collapsed);
	function commitLocal(next, message, reveal = false) {
		if (layoutSignature(tabs, groups) === layoutSignature(next.tabs, next.groups)) {
			setStatus("Already arranged that way.");
			return;
		}
		setPast((stack) => [...stack, {
			tabs,
			groups
		}].slice(-30));
		setTabs(next.tabs);
		setGroups(next.groups);
		setStatus(message);
		if (!reveal) return;
		if (!window.matchMedia("(max-width: 1023px)").matches) return;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		listRef.current?.scrollIntoView({
			behavior: reduce ? "auto" : "smooth",
			block: "start"
		});
	}
	function onGroup() {
		const next = applyGroup(tabs, groups, settings, only);
		const noun = matchNoun(settings.match, next.grouped);
		commitLocal(next, next.grouped === 0 ? "Put matching tabs together. None had enough tabs to group." : `Grouped ${next.grouped} ${noun}.${next.loose ? ` ${next.loose} left loose.` : ""}`, true);
	}
	function onSort(mode) {
		commitLocal(applySort(tabs, groups, mode, settings, only), mode === "title" ? "Sorted by title." : `Sorted by ${matchNoun(settings.match, 2)}.`, true);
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
		commitLocal({
			tabs,
			groups: applyCollapse(groups, collapsed, only)
		}, collapsed ? "Collapsed groups." : "Expanded groups.", true);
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
	function dropOn(target, after) {
		const fromId = dragId.current;
		dragId.current = null;
		setOver(null);
		if (fromId == null || fromId === target.id || target.pinned) return;
		const from = tabs.find((tab) => tab.id === fromId);
		if (!from || from.windowId !== target.windowId || from.pinned) return;
		commitLocal(moveTab(tabs, groups, fromId, target.index + (after ? 1 : 0)), "Moved tab.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto w-full min-w-0 max-w-6xl overflow-x-clip px-4 py-6 sm:py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-start justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FoldMark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-semibold tracking-tight",
							children: "Fold"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-xl text-sm text-muted",
						children: "Reorder tabs by domain. Group the ones that match."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "shrink-0 pt-1 text-right text-sm text-subtle tabular-nums",
					children: [
						tabs.length,
						" tabs",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block",
							children: [
								sites,
								" ",
								matchNoun(settings.match, sites)
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					ref: listRef,
					"aria-label": "Sample tabs",
					className: "order-2 min-w-0 scroll-mt-4 rounded-xl border border-line bg-surface p-4 lg:order-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Sample desk"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-subtle",
							children: "Drag a row to reorder"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-5",
						children: WINDOWS.map((win) => {
							const outside = settings.scope === "window" && win.id !== focused;
							const count = tabs.filter((tab) => tab.windowId === win.id).length;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: outside ? "opacity-60" : void 0,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-2 flex items-baseline justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-medium",
										children: win.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-subtle tabular-nums",
										children: [
											outside ? "Outside this action · " : "",
											count,
											" tabs"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid gap-1",
									children: blocksForWindow(tabs, groups, win.id).map((block) => block.type === "group" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupBlock, {
										group: block.group,
										members: block.tabs,
										match: settings.match,
										over,
										onToggle: () => commitLocal({
											tabs,
											groups: toggleGroup(groups, block.group.id)
										}, block.group.collapsed ? "Expanded group." : "Collapsed group."),
										onUngroup: () => commitLocal(ungroupOne(tabs, groups, block.group.id), `Ungrouped ${block.group.title}.`),
										onDragStart: (id) => {
											dragId.current = id;
										},
										onDragEnd: () => {
											dragId.current = null;
											setOver(null);
										},
										onOver: setDropOver,
										onDrop: dropOn,
										onDropHeader: () => {
											const first = block.tabs[0];
											if (first) dropOn(first, false);
										}
									}, `g-${block.group.id}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabRow, {
										tab: block.tab,
										match: settings.match,
										showDomain: true,
										over,
										onDragStart: (id) => {
											dragId.current = id;
										},
										onDragEnd: () => {
											dragId.current = null;
											setOver(null);
										},
										onOver: setDropOver,
										onDrop: dropOn
									}, `t-${block.tab.id}`))
								})]
							}, win.id);
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
					className: "order-1 grid min-w-0 gap-3 lg:sticky lg:top-4 lg:order-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Controls, {
						settings,
						windowName,
						focused,
						status,
						canUndo: past.length > 0,
						collapseLabel: allCollapsed ? "Expand" : "Collapse",
						onSettings: (patch) => setSettings((current) => ({
							...current,
							...patch
						})),
						onFocus: setFocused,
						onGroup,
						onSort,
						onUngroup,
						onCollapse: onCollapseAll,
						onUndo,
						onReset,
						showOptions: "desktop"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 lg:hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Options, {
					settings,
					onSettings: (patch) => setSettings((current) => ({
						...current,
						...patch
					}))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onReset,
					className: "mt-2 h-11 w-full rounded-md text-sm font-medium text-muted",
					children: "Reset sample"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-4 rounded-xl border border-line bg-surface p-4 sm:p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "Use it on your tabs"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 max-w-xl text-sm text-muted",
							children: "The desk above is a sample. The download is the Chrome extension. It reads titles and addresses on your computer and does not upload them."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "/fold-extension.zip",
							download: "fold-extension.zip",
							className: "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-fg px-4 text-sm font-semibold text-bg",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Download Fold"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
						className: "mt-5 grid gap-4 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Step, {
								n: "1",
								title: "Download",
								body: "Save the extension zip."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Step, {
								n: "2",
								title: "Unzip",
								body: "Keep the folder. The manifest file sits at its top."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Step, {
								n: "3",
								title: "Load unpacked",
								body: "Open chrome://extensions, turn on Developer mode, and choose that folder."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-sm break-words text-subtle",
						children: "Pin Fold from the toolbar. Alt+Shift+D sorts the current window. Alt+Shift+G groups it. Change those at chrome://extensions/shortcuts."
					})
				]
			})
		]
	});
}
function FoldMark() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 24 24",
		"aria-hidden": "true",
		className: "size-6 text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "3",
				y: "5",
				width: "18",
				height: "2.4",
				rx: "1.2",
				fill: "currentColor"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "8",
				y: "10.8",
				width: "13",
				height: "2.4",
				rx: "1.2",
				fill: "currentColor"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "3",
				y: "16.6",
				width: "18",
				height: "2.4",
				rx: "1.2",
				fill: "currentColor"
			})
		]
	});
}
function Step({ n, title, body }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flex size-7 shrink-0 items-center justify-center rounded-full bg-raised text-sm font-semibold",
			children: n
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm font-semibold",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm break-words text-muted",
			children: body
		})] })]
	});
}
function Controls({ settings, windowName, focused, status, canUndo, collapseLabel, onSettings, onFocus, onGroup, onSort, onUngroup, onCollapse, onUndo, onReset, showOptions }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 rounded-xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
				label: "Scope",
				value: settings.scope,
				onChange: (scope) => onSettings({ scope }),
				options: [{
					value: "window",
					label: "This window"
				}, {
					value: "all",
					label: "All windows"
				}]
			}),
			settings.scope === "window" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
					label: "Sample window",
					value: String(focused),
					onChange: (id) => onFocus(Number(id)),
					options: WINDOWS.map((win) => ({
						value: String(win.id),
						label: win.title
					}))
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onGroup,
						className: "h-11 rounded-md bg-fg text-sm font-semibold text-bg hover:opacity-90",
						children: "Group by domain"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onSort("domain"),
							className: "h-11 rounded-md border border-line bg-raised text-sm font-semibold hover:opacity-90",
							children: "Sort by domain"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onSort("title"),
							className: "h-11 rounded-md border border-line bg-raised text-sm font-semibold hover:opacity-90",
							children: "Sort by title"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onUngroup,
							className: "h-11 rounded-md border border-line bg-raised text-sm font-semibold hover:opacity-90",
							children: "Ungroup"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onCollapse,
							className: "h-11 rounded-md border border-line bg-raised text-sm font-semibold hover:opacity-90",
							children: collapseLabel
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onUndo,
						disabled: !canUndo,
						className: "h-11 rounded-md text-sm font-semibold text-muted disabled:opacity-40",
						children: "Undo"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs text-muted",
				children: describePlan(settings, windowName)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 min-h-5 text-sm",
				role: "status",
				children: status
			}),
			showOptions === "desktop" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 hidden border-t border-line pt-3 lg:block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Options, {
					settings,
					onSettings
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onReset,
					className: "mt-1 h-11 w-full rounded-md text-sm font-medium text-muted",
					children: "Reset sample"
				})]
			}) : null
		]
	});
}
function Options({ settings, onSettings }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
				label: "Match",
				value: settings.match,
				onChange: (match) => onSettings({ match }),
				options: [
					{
						value: "host",
						label: "Site"
					},
					{
						value: "root",
						label: "Root"
					},
					{
						value: "activity",
						label: "Activity"
					}
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
				label: "Domain order",
				value: settings.domainSort,
				onChange: (domainSort) => onSettings({ domainSort }),
				options: [{
					value: "az",
					label: "A to Z"
				}, {
					value: "count",
					label: "Busiest"
				}]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-11 items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm",
					children: "Minimum tabs in a group"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Decrease minimum",
							onClick: () => onSettings({ minGroup: Math.max(1, settings.minGroup - 1) }),
							className: "flex size-11 items-center justify-center rounded-sm border border-line bg-raised text-sm",
							children: "−"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-6 text-center text-sm tabular-nums",
							children: settings.minGroup
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Increase minimum",
							onClick: () => onSettings({ minGroup: Math.min(8, settings.minGroup + 1) }),
							className: "flex size-11 items-center justify-center rounded-sm border border-line bg-raised text-sm",
							children: "+"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
				checked: settings.keepPinned,
				onChange: (keepPinned) => onSettings({ keepPinned }),
				label: "Leave pinned tabs in place"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
				checked: settings.collapse,
				onChange: (collapse) => onSettings({ collapse }),
				label: "Collapse new groups"
			})
		]
	});
}
function Segmented({ label, value, onChange, options }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mb-2 text-xs text-subtle",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "radiogroup",
		"aria-label": label,
		className: `grid gap-1 rounded-md bg-bg p-1 ${options.length > 2 ? "grid-cols-3" : "grid-cols-2"}`,
		children: options.map((option) => {
			const selected = option.value === value;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				role: "radio",
				"aria-checked": selected,
				onClick: () => onChange(option.value),
				className: "h-10 rounded-sm text-sm font-medium " + (selected ? "bg-raised text-fg" : "text-muted hover:text-fg"),
				children: option.label
			}, option.value);
		})
	})] });
}
function Switch({ checked, onChange, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		role: "switch",
		"aria-checked": checked,
		onClick: () => onChange(!checked),
		className: "flex h-11 items-center justify-between gap-3 text-left text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "relative h-6 w-11 shrink-0 rounded-full " + (checked ? "bg-fg" : "border border-line bg-raised"),
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "knob absolute top-0.5 left-0.5 size-5 rounded-full " + (checked ? "translate-x-5 bg-bg" : "bg-muted") })
		})]
	});
}
function GroupBlock({ group, members, match, over, onToggle, onUngroup, onDragStart, onDragEnd, onOver, onDrop, onDropHeader }) {
	const edge = GROUP_EDGE[group.color] ?? "border-group-grey";
	const dot = GROUP_DOT[group.color] ?? "bg-group-grey";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-flip": `g-${group.id}`,
		className: `border-l-2 pl-3 ${edge}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onToggle,
				onDragOver: (event) => event.preventDefault(),
				onDrop: (event) => {
					event.preventDefault();
					onDropHeader();
				},
				className: "flex h-11 min-w-0 flex-1 items-center gap-3 text-left",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `size-2 shrink-0 rounded-full ${dot}`,
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate text-sm font-semibold",
						children: group.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-auto text-xs text-subtle tabular-nums",
						children: members.length
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onUngroup,
				className: "h-11 px-2 text-xs font-medium text-muted",
				children: "Ungroup"
			})]
		}), group.collapsed ? null : members.map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabRow, {
			tab,
			match,
			showDomain: false,
			over,
			onDragStart,
			onDragEnd,
			onOver,
			onDrop
		}, tab.id))]
	});
}
function TabRow({ tab, match, showDomain, over, onDragStart, onDragEnd, onOver, onDrop }) {
	const marker = over?.id === tab.id ? over.after ? "drop-after" : "drop-before" : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-flip": `t-${tab.id}`,
		draggable: !tab.pinned,
		onDragStart: (event) => {
			if (tab.pinned) return;
			onDragStart(tab.id);
			event.dataTransfer.effectAllowed = "move";
			event.dataTransfer.setData("text/plain", String(tab.id));
		},
		onDragEnd,
		onDragOver: (event) => {
			if (tab.pinned) return;
			event.preventDefault();
			const rect = event.currentTarget.getBoundingClientRect();
			onOver({
				id: tab.id,
				after: event.clientY > rect.top + rect.height / 2
			});
		},
		onDrop: (event) => {
			event.preventDefault();
			const rect = event.currentTarget.getBoundingClientRect();
			onDrop(tab, event.clientY > rect.top + rect.height / 2);
		},
		className: `flex h-11 items-center gap-3 rounded-sm px-1 ${marker} ${tab.pinned ? "" : "cursor-grab"}`,
		children: [
			tab.pinned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, {
				className: "size-4 shrink-0 text-subtle",
				"aria-label": "Pinned"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripVertical, {
				className: "size-4 shrink-0 text-subtle",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "flex size-7 shrink-0 items-center justify-center rounded-sm bg-raised font-mono text-xs text-muted",
				children: monogramLetter(tab.url, match)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `min-w-0 flex-1 truncate text-sm ${tab.active ? "font-semibold" : ""}`,
				children: tab.title
			}),
			showDomain ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hidden max-w-36 truncate font-mono text-xs text-subtle sm:block",
				children: labelFor(tab.url, match)
			}) : null
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Studio, {});
}
export { Home as component };
