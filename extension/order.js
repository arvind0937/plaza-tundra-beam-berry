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

export const GROUP_COLORS = Object.freeze([
  "grey",
  "blue",
  "red",
  "yellow",
  "green",
  "pink",
  "purple",
  "cyan",
]);

/** @type {Settings} */
export const DEFAULT_SETTINGS = Object.freeze({
  keepPinned: true,
  minGroup: 2,
  match: "host",
  domainSort: "az",
  collapse: false,
  scope: "window",
});

const MULTI_PART_SUFFIX = new Set([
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
  "web.app",
]);

/**
 * @param {unknown} raw
 * @returns {Settings}
 */
export function normalizeSettings(raw) {
  const source = raw && typeof raw === "object" ? /** @type {Partial<Settings>} */ (raw) : {};
  const min = Number(source.minGroup);
  return {
    keepPinned: source.keepPinned !== false,
    minGroup: Number.isFinite(min) ? Math.min(8, Math.max(1, Math.round(min))) : DEFAULT_SETTINGS.minGroup,
    match: source.match === "root" ? "root" : source.match === "activity" ? "activity" : "host",
    domainSort: source.domainSort === "count" ? "count" : "az",
    collapse: source.collapse === true,
    scope: source.scope === "all" ? "all" : "window",
  };
}

/**
 * @param {string} url
 * @returns {string}
 */
export function hostname(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "file:") return "local files";
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return parsed.protocol.replace(":", "") || "other";
    }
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
export function rootDomain(host) {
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
const CATALOG = [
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
      ["dev.azure.com", "Azure DevOps"],
      ["sourcegraph.com", "Sourcegraph"],
      ["graphite.dev", "Graphite"],
    ],
  },
  {
    id: "builds",
    name: "Builds",
    hosts: [
      ["circleci.com", "CircleCI"],
      ["buildkite.com", "Buildkite"],
      ["travis-ci.com", "Travis CI"],
      ["app.travis-ci.com", "Travis CI"],
      ["semaphoreci.com", "Semaphore"],
      ["appcenter.ms", "App Center"],
    ],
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
      ["pkg.go.dev", "pkg.go.dev"],
      ["nuget.org", "NuGet"],
      ["packagist.org", "Packagist"],
      ["pub.dev", "pub.dev"],
      ["hex.pm", "Hex"],
      ["jsr.io", "JSR"],
      ["repo1.maven.org", "Maven"],
      ["deno.com", "Deno"],
    ],
  },
  {
    id: "errors",
    name: "Errors",
    hosts: [
      ["sentry.io", "Sentry"],
      ["datadoghq.com", "Datadog"],
      ["grafana.com", "Grafana"],
      ["pagerduty.com", "PagerDuty"],
      ["newrelic.com", "New Relic"],
      ["bugsnag.com", "Bugsnag"],
      ["rollbar.com", "Rollbar"],
      ["splunk.com", "Splunk"],
      ["honeycomb.io", "Honeycomb"],
      ["betterstack.com", "Better Stack"],
      ["logrocket.com", "LogRocket"],
    ],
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
      ["render.com", "Render"],
      ["aws.amazon.com", "AWS"],
      ["cloud.google.com", "Google Cloud"],
      ["azure.microsoft.com", "Azure"],
      ["firebase.google.com", "Firebase"],
      ["supabase.com", "Supabase"],
      ["neon.tech", "Neon"],
      ["planetscale.com", "PlanetScale"],
      ["mongodb.com", "MongoDB"],
      ["digitalocean.com", "DigitalOcean"],
      ["heroku.com", "Heroku"],
      ["fly.io", "Fly.io"],
      ["snowflake.com", "Snowflake"],
      ["databricks.com", "Databricks"],
    ],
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
      ["app.hey.com", "HEY"],
      ["fastmail.com", "Fastmail"],
      ["hey.com", "HEY"],
      ["outlook.office365.com", "Outlook"],
      ["mail.zoho.com", "Zoho Mail"],
      ["mail.aol.com", "AOL Mail"],
      ["gmx.com", "GMX"],
      ["tuta.com", "Tuta"],
      ["superhuman.com", "Superhuman"],
    ],
  },
  {
    id: "calendar",
    name: "Calendar",
    hosts: [
      ["calendar.google.com", "Calendar"],
      ["calendar.yahoo.com", "Yahoo Calendar"],
    ],
  },
  {
    id: "docs",
    name: "Docs",
    hosts: [
      ["docs.google.com", "Google Docs"],
      ["office.com", "Office"],
      ["sharepoint.com", "SharePoint"],
      ["sheets.google.com", "Google Sheets"],
      ["slides.google.com", "Google Slides"],
      ["forms.google.com", "Google Forms"],
      ["gitbook.com", "GitBook"],
      ["readthedocs.io", "Read the Docs"],
      ["readthedocs.org", "Read the Docs"],
      ["overleaf.com", "Overleaf"],
      ["paper.dropbox.com", "Dropbox Paper"],
      ["quip.com", "Quip"],
    ],
  },
  {
    id: "files",
    name: "Files",
    hosts: [
      ["drive.google.com", "Drive"],
      ["dropbox.com", "Dropbox"],
      ["box.com", "Box"],
      ["onedrive.live.com", "OneDrive"],
      ["onedrive.com", "OneDrive"],
      ["icloud.com", "iCloud"],
      ["mega.nz", "MEGA"],
      ["wetransfer.com", "WeTransfer"],
      ["mediafire.com", "MediaFire"],
    ],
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
      ["lucid.app", "Lucid"],
      ["adobe.com", "Adobe"],
      ["behance.net", "Behance"],
      ["dribbble.com", "Dribbble"],
      ["invisionapp.com", "InVision"],
      ["zeplin.io", "Zeplin"],
      ["spline.design", "Spline"],
      ["pitch.com", "Pitch"],
      ["gamma.app", "Gamma"],
      ["photopea.com", "Photopea"],
      ["excalidraw.com", "Excalidraw"],
    ],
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
      ["messenger.com", "Messenger"],
      ["whatsapp.com", "WhatsApp"],
      ["wa.me", "WhatsApp"],
      ["telegram.org", "Telegram"],
      ["t.me", "Telegram"],
      ["signal.org", "Signal"],
      ["skype.com", "Skype"],
      ["line.me", "LINE"],
      ["viber.com", "Viber"],
      ["zulipchat.com", "Zulip"],
      ["mattermost.com", "Mattermost"],
      ["element.io", "Element"],
      ["messages.google.com", "Google Messages"],
      ["discordapp.com", "Discord"],
      ["teams.live.com", "Teams"],
    ],
  },
  {
    id: "meetings",
    name: "Meetings",
    hosts: [
      ["meet.google.com", "Meet"],
      ["zoom.us", "Zoom"],
      ["whereby.com", "Whereby"],
      ["webex.com", "Webex"],
      ["zoom.com", "Zoom"],
      ["calendly.com", "Calendly"],
      ["cal.com", "Cal.com"],
      ["gotomeeting.com", "GoTo Meeting"],
      ["gather.town", "Gather"],
      ["jit.si", "Jitsi"],
    ],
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
      ["todoist.com", "Todoist"],
      ["basecamp.com", "Basecamp"],
      ["wrike.com", "Wrike"],
      ["smartsheet.com", "Smartsheet"],
      ["ticktick.com", "TickTick"],
      ["any.do", "Any.do"],
      ["jira.com", "Jira"],
      ["plane.so", "Plane"],
    ],
  },
  {
    id: "notes",
    name: "Notes",
    hosts: [
      ["notion.so", "Notion"],
      ["evernote.com", "Evernote"],
      ["roamresearch.com", "Roam"],
      ["craft.do", "Craft"],
      ["coda.io", "Coda"],
      ["notion.com", "Notion"],
      ["keep.google.com", "Google Keep"],
      ["onenote.com", "OneNote"],
      ["onenote.office.com", "OneNote"],
      ["workflowy.com", "Workflowy"],
      ["obsidian.md", "Obsidian"],
      ["logseq.com", "Logseq"],
    ],
  },
  {
    id: "video",
    name: "Video",
    hosts: [
      ["youtube.com", "YouTube"],
      ["youtu.be", "YouTube"],
      ["vimeo.com", "Vimeo"],
      ["loom.com", "Loom"],
      ["twitch.tv", "Twitch"],
      ["dailymotion.com", "Dailymotion"],
      ["bilibili.com", "Bilibili"],
      ["kick.com", "Kick"],
      ["ted.com", "TED"],
      ["rumble.com", "Rumble"],
    ],
  },
  {
    id: "music",
    name: "Music",
    hosts: [
      ["music.youtube.com", "YouTube Music"],
      ["spotify.com", "Spotify"],
      ["soundcloud.com", "SoundCloud"],
      ["music.amazon.com", "Amazon Music"],
      ["music.apple.com", "Apple Music"],
      ["podcasts.apple.com", "Apple Podcasts"],
      ["tidal.com", "Tidal"],
      ["deezer.com", "Deezer"],
      ["pandora.com", "Pandora"],
      ["bandcamp.com", "Bandcamp"],
    ],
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
      ["amazon.fr", "Amazon"],
      ["amazon.it", "Amazon"],
      ["amazon.es", "Amazon"],
      ["amazon.co.jp", "Amazon"],
      ["amazon.com.au", "Amazon"],
      ["amazon.com.br", "Amazon"],
      ["amazon.sg", "Amazon"],
      ["amazon.sa", "Amazon"],
      ["ebay.com", "eBay"],
      ["ebay.co.uk", "eBay"],
      ["etsy.com", "Etsy"],
      ["walmart.com", "Walmart"],
      ["target.com", "Target"],
      ["bestbuy.com", "Best Buy"],
      ["costco.com", "Costco"],
      ["ikea.com", "IKEA"],
      ["aliexpress.com", "AliExpress"],
      ["alibaba.com", "Alibaba"],
      ["flipkart.com", "Flipkart"],
      ["noon.com", "Noon"],
      ["temu.com", "Temu"],
      ["shein.com", "SHEIN"],
      ["craigslist.org", "Craigslist"],
    ],
  },
  {
    id: "reference",
    name: "Reference",
    hosts: [
      ["stackoverflow.com", "Stack Overflow"],
      ["stackexchange.com", "Stack Exchange"],
      ["wikipedia.org", "Wikipedia"],
      ["developer.mozilla.org", "MDN"],
      ["devdocs.io", "DevDocs"],
      ["w3schools.com", "W3Schools"],
      ["geeksforgeeks.org", "GeeksforGeeks"],
      ["caniuse.com", "Can I use"],
      ["react.dev", "React"],
      ["vuejs.org", "Vue"],
      ["angular.dev", "Angular"],
      ["nextjs.org", "Next.js"],
      ["tailwindcss.com", "Tailwind"],
      ["typescriptlang.org", "TypeScript"],
      ["python.org", "Python"],
      ["go.dev", "Go"],
      ["rust-lang.org", "Rust"],
      ["kotlinlang.org", "Kotlin"],
      ["developer.apple.com", "Apple Developer"],
      ["developer.android.com", "Android Developers"],
      ["learn.microsoft.com", "Microsoft Learn"],
      ["superuser.com", "Super User"],
      ["serverfault.com", "Server Fault"],
      ["askubuntu.com", "Ask Ubuntu"],
      ["quora.com", "Quora"],
      ["wikihow.com", "wikiHow"],
      ["britannica.com", "Britannica"],
      ["wiktionary.org", "Wiktionary"],
      ["scholar.google.com", "Google Scholar"],
      ["translate.google.com", "Google Translate"],
    ],
  },
  {
    id: "reading",
    name: "Reading",
    hosts: [
      ["medium.com", "Medium"],
      ["substack.com", "Substack"],
      ["dev.to", "DEV"],
      ["goodreads.com", "Goodreads"],
      ["archive.org", "Internet Archive"],
      ["scribd.com", "Scribd"],
    ],
  },
  {
    id: "news",
    name: "News",
    hosts: [
      ["news.ycombinator.com", "Hacker News"],
      ["bbc.com", "BBC"],
      ["bbc.co.uk", "BBC"],
      ["reuters.com", "Reuters"],
      ["theverge.com", "The Verge"],
      ["techcrunch.com", "TechCrunch"],
      ["arstechnica.com", "Ars Technica"],
      ["wired.com", "Wired"],
      ["nytimes.com", "New York Times"],
      ["washingtonpost.com", "Washington Post"],
      ["theguardian.com", "The Guardian"],
      ["cnn.com", "CNN"],
      ["apnews.com", "AP"],
      ["wsj.com", "Wall Street Journal"],
      ["ft.com", "Financial Times"],
      ["economist.com", "The Economist"],
      ["bloomberg.com", "Bloomberg"],
      ["cnbc.com", "CNBC"],
      ["npr.org", "NPR"],
      ["aljazeera.com", "Al Jazeera"],
      ["indiatimes.com", "Times of India"],
      ["thehindu.com", "The Hindu"],
      ["hindustantimes.com", "Hindustan Times"],
      ["indianexpress.com", "Indian Express"],
      ["gulfnews.com", "Gulf News"],
      ["khaleejtimes.com", "Khaleej Times"],
      ["thenationalnews.com", "The National"],
      ["news.google.com", "Google News"],
      ["news.yahoo.com", "Yahoo News"],
    ],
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
      ["bsky.app", "Bluesky"],
      ["tiktok.com", "TikTok"],
      ["pinterest.com", "Pinterest"],
      ["snapchat.com", "Snapchat"],
      ["tumblr.com", "Tumblr"],
      ["producthunt.com", "Product Hunt"],
      ["vk.com", "VK"],
      ["fb.com", "Facebook"],
      ["lnkd.in", "LinkedIn"],
    ],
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
      ["crunchyroll.com", "Crunchyroll"],
      ["imdb.com", "IMDb"],
      ["letterboxd.com", "Letterboxd"],
      ["rottentomatoes.com", "Rotten Tomatoes"],
      ["paramountplus.com", "Paramount+"],
      ["peacocktv.com", "Peacock"],
      ["tv.apple.com", "Apple TV"],
      ["hotstar.com", "Disney+ Hotstar"],
      ["jiocinema.com", "JioCinema"],
      ["play.google.com", "Google Play"],
      ["iplayer.bbc.co.uk", "BBC iPlayer"],
    ],
  },
  {
    id: "maps",
    name: "Maps",
    hosts: [
      ["maps.google.com", "Maps"],
      ["maps.apple.com", "Apple Maps"],
      ["openstreetmap.org", "OpenStreetMap"],
      ["waze.com", "Waze"],
      ["maps.bing.com", "Bing Maps"],
      ["mapquest.com", "MapQuest"],
      ["earth.google.com", "Google Earth"],
      ["citymapper.com", "Citymapper"],
    ],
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
      ["poe.com", "Poe"],
      ["openai.com", "OpenAI"],
      ["anthropic.com", "Anthropic"],
      ["deepseek.com", "DeepSeek"],
      ["mistral.ai", "Mistral"],
      ["meta.ai", "Meta AI"],
      ["copilot.microsoft.com", "Copilot"],
      ["cursor.com", "Cursor"],
      ["huggingface.co", "Hugging Face"],
      ["midjourney.com", "Midjourney"],
      ["character.ai", "Character.AI"],
      ["groq.com", "Groq"],
      ["aistudio.google.com", "Google AI Studio"],
      ["notebooklm.google.com", "NotebookLM"],
      ["colab.research.google.com", "Colab"],
    ],
  },
  {
    id: "search",
    name: "Search",
    hosts: [
      ["bing.com", "Bing"],
      ["duckduckgo.com", "DuckDuckGo"],
      ["brave.com", "Brave"],
      ["kagi.com", "Kagi"],
      ["ecosia.org", "Ecosia"],
      ["baidu.com", "Baidu"],
      ["yandex.com", "Yandex"],
      ["search.yahoo.com", "Yahoo"],
    ],
  },
  {
    id: "finance",
    name: "Finance",
    hosts: [
      ["paypal.com", "PayPal"],
      ["stripe.com", "Stripe"],
      ["wise.com", "Wise"],
      ["revolut.com", "Revolut"],
      ["venmo.com", "Venmo"],
      ["cash.app", "Cash App"],
      ["coinbase.com", "Coinbase"],
      ["binance.com", "Binance"],
      ["kraken.com", "Kraken"],
      ["robinhood.com", "Robinhood"],
      ["fidelity.com", "Fidelity"],
      ["vanguard.com", "Vanguard"],
      ["tradingview.com", "TradingView"],
      ["finance.yahoo.com", "Yahoo Finance"],
      ["chase.com", "Chase"],
      ["bankofamerica.com", "Bank of America"],
      ["wellsfargo.com", "Wells Fargo"],
      ["citi.com", "Citi"],
      ["americanexpress.com", "American Express"],
      ["capitalone.com", "Capital One"],
      ["hsbc.com", "HSBC"],
      ["icicibank.com", "ICICI"],
      ["hdfcbank.com", "HDFC"],
      ["axisbank.com", "Axis"],
      ["onlinesbi.sbi", "SBI"],
      ["sbi.co.in", "SBI"],
      ["emiratesnbd.com", "Emirates NBD"],
      ["adcb.com", "ADCB"],
      ["mashreqbank.com", "Mashreq"],
    ],
  },
  {
    id: "travel",
    name: "Travel",
    hosts: [
      ["booking.com", "Booking.com"],
      ["airbnb.com", "Airbnb"],
      ["expedia.com", "Expedia"],
      ["kayak.com", "Kayak"],
      ["skyscanner.net", "Skyscanner"],
      ["skyscanner.com", "Skyscanner"],
      ["tripadvisor.com", "Tripadvisor"],
      ["agoda.com", "Agoda"],
      ["hotels.com", "Hotels.com"],
      ["makemytrip.com", "MakeMyTrip"],
      ["uber.com", "Uber"],
      ["lyft.com", "Lyft"],
      ["careem.com", "Careem"],
      ["emirates.com", "Emirates"],
    ],
  },
  {
    id: "food",
    name: "Food",
    hosts: [
      ["ubereats.com", "Uber Eats"],
      ["doordash.com", "DoorDash"],
      ["grubhub.com", "Grubhub"],
      ["deliveroo.com", "Deliveroo"],
      ["talabat.com", "Talabat"],
      ["zomato.com", "Zomato"],
      ["swiggy.com", "Swiggy"],
      ["instacart.com", "Instacart"],
      ["yelp.com", "Yelp"],
      ["opentable.com", "OpenTable"],
    ],
  },
  {
    id: "learning",
    name: "Learning",
    hosts: [
      ["coursera.org", "Coursera"],
      ["udemy.com", "Udemy"],
      ["edx.org", "edX"],
      ["khanacademy.org", "Khan Academy"],
      ["duolingo.com", "Duolingo"],
      ["codecademy.com", "Codecademy"],
      ["freecodecamp.org", "freeCodeCamp"],
      ["leetcode.com", "LeetCode"],
      ["hackerrank.com", "HackerRank"],
      ["codeforces.com", "Codeforces"],
      ["classroom.google.com", "Google Classroom"],
      ["learning.linkedin.com", "LinkedIn Learning"],
    ],
  },
  {
    id: "games",
    name: "Games",
    hosts: [
      ["steampowered.com", "Steam"],
      ["epicgames.com", "Epic Games"],
      ["xbox.com", "Xbox"],
      ["playstation.com", "PlayStation"],
      ["roblox.com", "Roblox"],
      ["chess.com", "Chess.com"],
      ["lichess.org", "Lichess"],
    ],
  },
  {
    id: "sports",
    name: "Sports",
    hosts: [
      ["espn.com", "ESPN"],
      ["cricbuzz.com", "Cricbuzz"],
      ["espncricinfo.com", "ESPNcricinfo"],
      ["flashscore.com", "Flashscore"],
      ["sofascore.com", "Sofascore"],
      ["nba.com", "NBA"],
      ["fifa.com", "FIFA"],
    ],
  },
  {
    id: "weather",
    name: "Weather",
    hosts: [
      ["weather.com", "Weather"],
      ["accuweather.com", "AccuWeather"],
      ["windy.com", "Windy"],
    ],
  },
  {
    id: "photos",
    name: "Photos",
    hosts: [
      ["photos.google.com", "Google Photos"],
      ["flickr.com", "Flickr"],
      ["unsplash.com", "Unsplash"],
      ["imgur.com", "Imgur"],
    ],
  },
  {
    id: "jobs",
    name: "Jobs",
    hosts: [
      ["indeed.com", "Indeed"],
      ["glassdoor.com", "Glassdoor"],
      ["wellfound.com", "Wellfound"],
      ["levels.fyi", "Levels.fyi"],
      ["naukri.com", "Naukri"],
      ["dice.com", "Dice"],
    ],
  },
  {
    id: "analytics",
    name: "Analytics",
    hosts: [
      ["analytics.google.com", "Google Analytics"],
      ["amplitude.com", "Amplitude"],
      ["mixpanel.com", "Mixpanel"],
      ["hotjar.com", "Hotjar"],
      ["posthog.com", "PostHog"],
      ["plausible.io", "Plausible"],
    ],
  },
  {
    id: "commerce",
    name: "Commerce",
    hosts: [
      ["shopify.com", "Shopify"],
      ["squareup.com", "Square"],
      ["bigcommerce.com", "BigCommerce"],
    ],
  },
];

/** @type {Map<string, { activity: string, product: string }>} */
const HOSTS = new Map();
/** @type {Map<string, string>} */
const ACTIVITY_NAMES = new Map();

for (const row of CATALOG) {
  ACTIVITY_NAMES.set(row.id, row.name);
  for (const [host, product] of row.hosts) {
    HOSTS.set(host, { activity: row.id, product });
  }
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
export function groupLabel(key, match) {
  if (match === "activity") return ACTIVITY_NAMES.get(key) || lookupHost(key)?.product || key;
  return lookupHost(key)?.product || key;
}

/**
 * @param {string} url
 * @param {MatchMode} match
 * @returns {string}
 */
export function labelFor(url, match) {
  return groupLabel(domainKey(url, match), match);
}

/**
 * @param {MatchMode} match
 * @param {number} count
 * @returns {string}
 */
export function matchNoun(match, count) {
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
export function domainKey(url, match) {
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
export function colorForKey(key) {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return GROUP_COLORS[hash % GROUP_COLORS.length] || "grey";
}

/**
 * @param {string} url
 * @param {MatchMode} match
 * @returns {string}
 */
export function monogramLetter(url, match) {
  const label = labelFor(url, match).trim();
  return (label[0] || "?").toUpperCase();
}

/**
 * @param {TabModel[]} tabs
 * @param {MatchMode} match
 * @returns {number}
 */
export function countDomains(tabs, match) {
  const keys = new Set();
  for (const tab of tabs) keys.add(domainKey(tab.url, match));
  return keys.size;
}

/**
 * @param {Settings} settings
 * @param {string} windowName
 * @returns {string}
 */
export function describePlan(settings, windowName) {
  const where = settings.scope === "all" ? "All windows" : windowName || "This window";
  const unit =
    settings.match === "activity" ? "Activities" : settings.match === "root" ? "Root domains" : "Sites";
  const order = settings.domainSort === "count" ? "busiest first" : "A to Z";
  const pin = settings.keepPinned ? "Pinned tabs stay put." : "Pinned tabs sort on the left.";
  const collapse = settings.collapse ? " New groups start collapsed." : "";
  const named =
    settings.match === "activity"
      ? " GitHub and GitLab share Code review."
      : settings.match === "host"
        ? " Known sites use a short name."
        : "";
  return `${where}. ${unit}, ${order}.${named} Groups need ${settings.minGroup}+ tabs. ${pin} Sort clears groups.${collapse}`;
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
  if (mode === "title") {
    return a.title.localeCompare(b.title, undefined, { sensitivity: "base" }) || a.index - b.index || a.id - b.id;
  }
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
    const counts = new Map();
    for (const tab of list) {
      const key = domainKey(tab.url, settings.match);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return [...list].sort((a, b) => compareTabs(a, b, mode, settings, counts));
  };
  const pinnedOut = settings.keepPinned ? pinned : sortList(pinned);
  return [...pinnedOut, ...sortList(free)];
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
export function applySort(tabs, groups, mode, settings, onlyWindowId) {
  const next = cloneTabs(tabs);
  for (const windowId of windowIdsOf(next, onlyWindowId)) {
    const arranged = arrangeWindow(
      next.filter((tab) => tab.windowId === windowId),
      settings,
      mode,
    );
    arranged.forEach((tab, index) => {
      tab.index = index;
      tab.groupId = -1;
    });
  }
  const live = new Set(next.map((tab) => tab.groupId));
  return {
    tabs: next.sort(byPos),
    groups: cloneGroups(groups).filter((group) => live.has(group.id)),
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
export function applyGroup(tabs, groups, settings, onlyWindowId) {
  const next = cloneTabs(tabs);
  const prevGroups = cloneGroups(groups);
  /** @type {GroupModel[]} */
  const made = [];
  let seq = nextGroupSeq(next, prevGroups);
  let loose = 0;
  const touched = new Set(windowIdsOf(next, onlyWindowId));

  for (const windowId of touched) {
    const arranged = arrangeWindow(
      next.filter((tab) => tab.windowId === windowId),
      settings,
      "domain",
    );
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
      if (members.length < settings.minGroup) {
        loose += members.length;
      } else {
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
          collapsed: reuse ? reuse.collapsed : settings.collapse,
        });
      }
      cursor = end;
    }
  }

  const kept = prevGroups.filter(
    (group) => !touched.has(group.windowId) && next.some((tab) => tab.groupId === group.id),
  );

  return {
    tabs: next.sort(byPos),
    groups: [...kept, ...made],
    grouped: made.length,
    loose,
  };
}

/**
 * @param {TabModel[]} tabs
 * @param {GroupModel[]} groups
 * @param {number | null} onlyWindowId
 * @returns {{ tabs: TabModel[], groups: GroupModel[] }}
 */
export function applyUngroup(tabs, groups, onlyWindowId) {
  const next = cloneTabs(tabs).map((tab) => {
    if (onlyWindowId != null && tab.windowId !== onlyWindowId) return tab;
    return { ...tab, groupId: -1 };
  });
  return {
    tabs: next,
    groups: cloneGroups(groups).filter((group) => next.some((tab) => tab.groupId === group.id)),
  };
}

/**
 * @param {TabModel[]} tabs
 * @param {GroupModel[]} groups
 * @param {number} groupId
 * @returns {{ tabs: TabModel[], groups: GroupModel[] }}
 */
export function ungroupOne(tabs, groups, groupId) {
  return {
    tabs: cloneTabs(tabs).map((tab) => (tab.groupId === groupId ? { ...tab, groupId: -1 } : tab)),
    groups: cloneGroups(groups).filter((group) => group.id !== groupId),
  };
}

/**
 * @param {GroupModel[]} groups
 * @param {boolean} collapsed
 * @param {number | null} onlyWindowId
 * @returns {GroupModel[]}
 */
export function applyCollapse(groups, collapsed, onlyWindowId) {
  return cloneGroups(groups).map((group) => {
    if (onlyWindowId != null && group.windowId !== onlyWindowId) return group;
    return { ...group, collapsed };
  });
}

/**
 * @param {GroupModel[]} groups
 * @param {number} groupId
 * @returns {GroupModel[]}
 */
export function toggleGroup(groups, groupId) {
  return groups.map((group) => (group.id === groupId ? { ...group, collapsed: !group.collapsed } : { ...group }));
}

/**
 * @param {TabModel[]} tabs
 * @param {GroupModel[]} groups
 * @param {number} tabId
 * @param {number} toIndex
 * @returns {{ tabs: TabModel[], groups: GroupModel[] }}
 */
export function moveTab(tabs, groups, tabId, toIndex) {
  const source = tabs.find((tab) => tab.id === tabId);
  if (!source || source.pinned) return { tabs: cloneTabs(tabs), groups: cloneGroups(groups) };

  const next = cloneTabs(tabs);
  const moving = next.find((tab) => tab.id === tabId);
  if (!moving) return { tabs: next, groups: cloneGroups(groups) };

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
  if (prevGroup !== -1 && targetGroup !== -1 && prevGroup !== targetGroup) {
    groupId = -1;
  } else if (targetGroup !== -1) {
    groupId = targetGroup;
  } else if (prevGroup !== -1) {
    groupId = prevGroup;
  }

  const placed = { ...moving, groupId };
  without.splice(insertAt, 0, placed);
  without.forEach((tab, index) => {
    tab.index = index;
  });

  const rest = next.filter((tab) => tab.windowId !== moving.windowId);
  const merged = [...rest, ...without].sort(byPos);
  return {
    tabs: merged,
    groups: cloneGroups(groups).filter((group) => merged.some((tab) => tab.groupId === group.id)),
  };
}

/**
 * @param {TabModel[]} tabs
 * @param {GroupModel[]} groups
 * @param {number} windowId
 * @returns {Block[]}
 */
export function blocksForWindow(tabs, groups, windowId) {
  const list = tabs.filter((tab) => tab.windowId === windowId).sort(byPos);
  /** @type {Map<number, GroupModel>} */
  const byId = new Map(groups.map((group) => [group.id, group]));
  /** @type {Block[]} */
  const blocks = [];
  let index = 0;
  while (index < list.length) {
    const tab = list[index];
    if (!tab) break;
    const group = tab.groupId !== -1 ? byId.get(tab.groupId) : undefined;
    if (group) {
      /** @type {TabModel[]} */
      const members = [];
      const groupId = tab.groupId;
      while (index < list.length && list[index]?.groupId === groupId) {
        const member = list[index];
        if (member) members.push(member);
        index += 1;
      }
      blocks.push({ type: "group", group, tabs: members });
    } else {
      blocks.push({ type: "tab", tab });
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
export function layoutSignature(tabs, groups) {
  const tabsPart = [...tabs]
    .sort((a, b) => a.id - b.id)
    .map((tab) => `${tab.id}.${tab.windowId}.${tab.index}.${tab.groupId}`)
    .join("|");
  const groupsPart = [...groups]
    .sort((a, b) => a.id - b.id)
    .map((group) => `${group.id}.${group.windowId}.${group.collapsed ? 1 : 0}.${group.title}.${group.color}`)
    .join("|");
  return `${tabsPart}#${groupsPart}`;
}
