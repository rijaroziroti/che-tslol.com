import type { IconName } from "../components/icons/types";
import {
  blogPostPath,
  normalizeInternalPath,
  productPath,
  ROUTES,
} from "../utils/path";
export type FaqTopic =
  | "all"
  | "plans"
  | "esp"
  | "scripts"
  | "safety"
  | "products"
  | "blog"
  | "setup";
export interface SiteFaqItem {
  id: string;
  topic: FaqTopic;
  icon: IconName;
  q: string;
  a: string;
  aHtml?: string;
  scopes?: string[];
}
function a(text: string): string {
  return text;
}
function link(text: string, href: string): string {
  return `<a href="${normalizeInternalPath(href)}">${text}</a>`;
}
/** Plain tier names, avoid repeating the same anchor text across many FAQ answers. */ const lite = "Lite";
const pro = "Pro";
const productsHub = link("league cheat products hub", ROUTES.products);
const productsHubAlt = link("main league products catalog", ROUTES.products);
const productsHubGuides = link(
  "tier pages on the products hub",
  ROUTES.products,
);
const hwid = link("HWID Spoofer utility page", productPath("hwid-spoofer"));
const hwidAlt = link(
  "hardware ID spoofer listing",
  productPath("hwid-spoofer"),
);
const ugc = link("UGC appeal workspace", productPath("ugc"));
const ugcAlt = link("UGC ban-appeal tool page", productPath("ugc"));
const ugcInit = link("UGC recovery options", productPath("ugc"));
const skin = link("league skin changer", "/go/skin-changer/");
const skinAlt = link("Pro tier (combat modules)", productPath("pro"));
const faqPage = link("pre-purchase FAQ hub", ROUTES.faq);
const faqPageAlt = link("complete buying FAQ index", ROUTES.faq);
const blog = link("league buy guides archive", ROUTES.blog);
const litePage = link("Lite ESP and map overlay tier page", ROUTES.productsLite);
const proPage = link("Pro combat assist tier page", ROUTES.productsPro);
const guideFeatures = link(
  "league cheats features guide",
  blogPostPath("features"),
);
const guideLiteVsPro = link("Lite vs Pro guide", blogPostPath("lite-vs-pro"));
const guideEsp = link("ESP and map overlay setup guide", blogPostPath("esp"));
const guidePatch = link(
  "league patch day checklist",
  blogPostPath("patch-day"),
);
const guideBuy = link(
  "is a league cheat subscription worth it",
  blogPostPath("buy-guide"),
);
const guideExternal = link("external cheat guide", blogPostPath("external"));
const guideStream = link(
  "stream-proof setup guide",
  blogPostPath("stream-proof"),
);
const guideAdmin = link(
  "practice-mode and dev commands guide",
  blogPostPath("cheat-codes"),
);
const guideHwid = link(
  "HWID spoofer vs new account guide",
  blogPostPath("hwid"),
);
const guideEacInit = link(
  "anti-cheat failed to initialize troubleshooting guide",
  blogPostPath("anti-cheat-error"),
);
const guideAimbot = link("combat assist and aim assist guide", blogPostPath("aimbot"));
export const siteFaqs: SiteFaqItem[] = [
  {
    id: "status",
    topic: "setup",
    icon: "faqStatus",
    q: "Where do I check if league cheats are online?",
    a: a(
      "The status line is on cheatslol.com and in the Discord #status channel. Always check it after a league update, a major patch, or a anti-cheat update.",
    ),
  },
  {
    id: "after-buy",
    topic: "setup",
    icon: "faqAfterBuy",
    q: "What happens after I buy?",
    a: a(
      "Your portal unlocks the loader, setup guide and config library via our checkout. Follow the guide before launching league, and start the loader before the game so anti-cheat sees a clean launch order.",
    ),
  },
  {
    id: "ban-risk",
    topic: "safety",
    icon: "faqBanRisk",
    q: "Can I get banned using league cheats?",
    a: a(
      "Yes, any third-party software carries risk. anti-cheat, server-side checks and admin reports all evolve, and league bans can follow your Windows PC account and hardware. Read the current status and accept the risk before use.",
    ),
  },
  {
    id: "platforms",
    topic: "setup",
    icon: "faqPlatforms",
    q: "Which platforms are supported?",
    a: a(
      "league on Windows PC for PC, Windows 10/11 64-bit only. league console editions, macOS and Linux are not supported.",
    ),
  },
  {
    id: "license-move",
    topic: "setup",
    icon: "faqLicenseMove",
    q: "Can I move my license to a new PC?",
    a: a(
      "Yes, use the HWID reset in your portal or open a Discord ticket. Limits depend on your tier.",
    ),
  },
  {
    id: "products-page",
    topic: "products",
    icon: "faqProductsPage",
    q: "Where are products and utilities listed?",
    a: `${productsHub} lists ${link("league Cheats in the catalog", productPath("pro"))}, ${link("HWID Spoofer in the catalog", productPath("hwid-spoofer"))}, and ${link("UGC in the catalog", productPath("ugc"))} with feature lists and checkout via our partner.`,
  },
  {
    id: "what-is-esp",
    topic: "esp",
    icon: "faqWhatIsEsp",
    q: "What is league ESP and what does it show?",
    a: `Player ESP draws boxes, names, stamina, distance and role outlines through walls and cover. It also marks opponents, objectives, cover angles, ziplines, bots and enemies, and off-angle lurkers. ${lite} covers the full awareness overlay. ${pro} and ${pro} add aim assist on top. Setup details are in the ${guideEsp}. Browse the ${litePage} for module lists.`,
    scopes: ["lite", "pro"],
  },
  {
    id: "esp-vs-scripts",
    topic: "esp",
    icon: "faqEspVsScripts",
    q: "What is the difference between ESP and combat assist?",
    a: `ESP and map overlay are information overlays, they never move your mouse. Combat assist, Aim assist and Shot timing assist are aim assist modules on ${pro} and ${pro}. You can run ESP-only on ${lite} and keep a much quieter footprint in a match.`,
  },
  {
    id: "which-tier-esp",
    topic: "plans",
    icon: "faqWhichTierEsp",
    q: "Which tier do I need for ESP only?",
    a: `${lite} is listed for player-awareness features. ${pro} adds aim controls. Skin and other utilities may be separate products; confirm the current module list with support before checkout.`,
    scopes: ["lite"],
  },
  {
    id: "which-tier-scripts",
    topic: "scripts",
    icon: "faqWhichTierScripts",
    q: "Which tier includes Combat assist and Shot timing assist?",
    a: `${pro} ships aim assist / precision combat assist, target select, strike timing helpers and shot timing assist. ${pro} includes everything in Pro plus objective helpers and Skin unlock. ${lite} has no aim assist, it is overlay only.`,
    scopes: ["pro"],
  },
  {
    id: "aim-modes",
    topic: "scripts",
    icon: "faqEspVsScripts",
    q: "Combat assist or Aim assist, which should I use?",
    a: `Hard combat assist snaps aim and shot placement more aggressively and looks obvious in replays. Aim assist only nudges shot placement toward the target with smoothing, which looks closer to a human. Start with Aim assist, a small FOV and a humanized smoothing value. See the ${guideAimbot}.`,
    scopes: ["pro"],
  },
  {
    id: "no-shot timing",
    topic: "scripts",
    icon: "faqWhichTierScripts",
    q: "How does shot timing assist work in league?",
    a: `Availability and behavior depend on the current Pro build. Ask support whether shot-timing controls are included, then test one setting at a time in a low-pressure session. No setting removes account risk.`,
    scopes: ["pro"],
  },
  {
    id: "rank-lite-vs-pro",
    topic: "plans",
    icon: "faqRankTiers",
    q: "How do you rank Lite vs Pro?",
    a: `${lite} is listed for awareness features; ${pro} adds aim controls. Cosmetics and utilities may have separate terms. Compare the current module lists in ${guideLiteVsPro} and confirm availability before checkout.`,
  },
  {
    id: "elite-slots",
    topic: "plans",
    icon: "faqEliteSlots",
    q: "When are Pro checkout slots limited?",
    a: `Availability can change after game updates. Ask support whether Pro access is currently available before checkout, and read ${guideLiteVsPro}.`,
    scopes: ["pro"],
  },
  {
    id: "stream-proof",
    topic: "esp",
    icon: "faqStreamProof",
    q: "Can OBS capture my overlay?",
    a: `Capture behavior depends on the overlay and recording method. Do not assume a software capture option works with a capture card. Record a local test and see ${guideStream}.`,
  },
  {
    id: "undetected",
    topic: "safety",
    icon: "faqUndetected",
    q: "Are league cheats guaranteed?",
    a: a(
      "No. A compatibility or availability label is not a detection guarantee. Ask support for the latest verification after each League of Legends update and understand the account risk before use.",
    ),
  },
  {
    id: "esp-safer",
    topic: "safety",
    icon: "faqEspSafer",
    q: "Is ESP-only safer than combat assist?",
    a: a(
      "ESP is quieter than an obvious combat assist or perfect green-timing pattern in a replay, but it is still a cheat. Opponents, clips and anti-cheat do not ignore overlays because aim assist is off. Conservative presets and sensible reaction timing reduce reports.",
    ),
  },
  {
    id: "hwid-when",
    topic: "products",
    icon: "faqHwidWhen",
    q: "When do I need the HWID Spoofer?",
    a: `Use ${hwid} when a fresh Windows PC account gets blocked instantly on one PC but works on another, a hardware-level restriction. It is not for account-only bans; see ${ugcAlt} for appeal workflows instead.`,
    scopes: ["hwid-spoofer"],
  },
  {
    id: "hwid-after-ban",
    topic: "safety",
    icon: "faqHwidWhen",
    q: "Do I need a new account and a spoofer after an game ban?",
    a: `Usually both: a new Windows PC account with league, plus ${hwidAlt} if the ban is tied to your hardware. Read the ${guideHwid} before buying anything, and never reuse the banned account on your main PC.`,
  },
  {
    id: "ugc-what",
    topic: "products",
    icon: "faqUgcWhat",
    q: "What is UGC?",
    a: `${ugc} (Unban & Governance Control) is an appeal workspace for anti-cheat and game bans and Windows PC restrictions, custom workflows and case tracking, not a guaranteed unban service.`,
    scopes: ["ugc"],
  },
  {
    id: "skin-changer",
    topic: "products",
    icon: "faqSkinChanger",
    q: "Does Skin unlock modify my Windows PC inventory?",
    a: `${skin} previews character skins and cosmetics, decals and cosmetic packs locally on your client. Other players see your real inventory. Skin unlock ships with ${pro}, see the ${guideLiteVsPro} for what is included.`,
    scopes: ["pro"],
  },
  {
    id: "external-loader",
    topic: "products",
    icon: "faqExternalLoader",
    q: "Is the loader injected into the league install?",
    a: `league Cheats runs external with cloud config sync, no files are written into the league install directory. anti-cheat risk still applies. See the ${guideExternal} and ${productsHubAlt}.`,
  },
  {
    id: "blog-vs-cheats",
    topic: "blog",
    icon: "faqBlogVsCheats",
    q: "Are practice-mode commands the same as league cheats?",
    a: `No. Built-in practice/admin commands only work where you have host rights. Paid league cheats are separate products for live matches and team fights, see the ${proPage} and the ${guideAdmin}.`,
  },
  {
    id: "blog-setup",
    topic: "blog",
    icon: "faqBlogSetup",
    q: "Where do blog setup guides point for purchase?",
    a: `Guides link to tier pages and ${productsHubGuides}. Checkout runs through our secure partner, never paste loader files from random Discord DMs. Walkthrough: ${guideBuy}.`,
  },
  {
    id: "compare-plans",
    topic: "plans",
    icon: "faqComparePlans",
    q: "Where do I compare plans side by side?",
    a: `Each cheat tier page includes a compare table. This FAQ page collects product, cheat and blog answers in one place, and the ${guideFeatures} maps every module to a tier.`,
  },
  {
    id: "who-lite",
    topic: "plans",
    icon: "faqWhoLite",
    q: "Who should stay on Lite?",
    a: `Players who only want ESP, map overlay, and stream-proof options without aim assist. Use ${litePage} and stay on ${lite}.`,
    scopes: ["lite"],
  },
  {
    id: "who-pro",
    topic: "plans",
    icon: "faqWhoPro",
    q: "Who should buy Pro?",
    a: `Buyers who need aim controls alongside player-awareness features should compare ${guideLiteVsPro} and confirm current availability before opening ${proPage}.`,
    scopes: ["pro"],
  },
  {
    id: "anti-cheat-update",
    topic: "safety",
    icon: "faqEacUpdate",
    q: "What should I do after a anti-cheat or league update?",
    a: a(
      "Pause third-party software and ask support to confirm compatibility with the new League of Legends version. Check the patch-day checklist and do not treat a label alone as a safety guarantee.",
    ),
  },
  {
    id: "anti-cheat-init",
    topic: "setup",
    icon: "faqEacUpdate",
    q: "anti-cheat says it failed to initialize, is that a ban?",
    a: `Not necessarily. Verify League of Legends files through Riot Client and follow official Riot Vanguard troubleshooting. Keep the exact error message for support. See ${guideEacInit}; account restrictions are a separate issue covered by ${ugcInit}.`,
  },
  {
    id: "discord-help",
    topic: "setup",
    icon: "faqDiscordHelp",
    q: "How do I get install help?",
    a: a(
      "Open Discord after purchase with your order email, Windows version and league client build. Staff walk through loader setup live.",
    ),
  },
  {
    id: "server-types",
    topic: "plans",
    icon: "faqServerModes",
    q: "Do tiers work on matches, official servers and community servers?",
    a: `Mode compatibility can change. Ask support which League of Legends modes and features are currently tested for ${lite} and ${pro} before buying.`,
  },
  {
    id: "zoom-hack",
    topic: "esp",
    icon: "faqZoomHack",
    q: "Which tier includes FOV Hack?",
    a: `Check the current ${lite} and ${pro} feature lists for camera FOV options. A wider view can help awareness but may make distant targets smaller; no setting guarantees safety.`,
    scopes: ["lite"],
  },
  {
    id: "vehicle-esp",
    topic: "esp",
    icon: "faqWhatIsEsp",
    q: "What does Player and pack ESP highlight?",
    a: `Player indicators may show opponents, teammates and distance information. The exact markers depend on the current build; see ${link("readable ESP layout tips", blogPostPath("esp"))}.`,
    scopes: ["lite", "pro"],
  },
  {
    id: "auto-farm",
    topic: "scripts",
    icon: "faqAutoFarm",
    q: "Which tier includes objective helpers?",
    a: `Objective helpers ship on ${pro}. ${lite} stays ESP-only without farm automation.`,
    scopes: ["pro"],
  },
  {
    id: "private-cheats",
    topic: "safety",
    icon: "faqPrivateCheats",
    q: "What are private league cheats?",
    a: a(
      "Private means per-user keys and maintained builds, not public zip packs. league Cheats ships portal delivery for ESP, aim assist and map overlay tiers.",
    ),
  },
  {
    id: "faq-more",
    topic: "all",
    icon: "faqMore",
    q: "Where is the full FAQ?",
    a: `This site includes landing FAQs and per-page sections. See the ${faqPage} for all product, cheat and blog answers, or read ${blog} for deep guides.`,
  },
];
export function getLandingFaqs(): SiteFaqItem[] {
  return siteFaqs.filter((f) =>
    [
      "status",
      "after-buy",
      "ban-risk",
      "platforms",
      "license-move",
      "products-page",
    ].includes(f.id),
  );
}
export function getAllFaqs(): SiteFaqItem[] {
  return siteFaqs.filter((f) => f.topic !== "all");
}
/** Shared FAQ block copy + filters (home, /faq/, products, blog). */ export const SITE_FAQ_SECTION_COPY =
  {
    eyebrow: "league topics",
    title: "Browse league cheat answers by category",
    subtitle:
      "Filter league plans, ESP, combat assist, products, setup and buy-guide answers.",
  } as const;
export const SITE_FAQ_FILTER_TOPICS: FaqTopic[] = [
  "all",
  "plans",
  "esp",
  "scripts",
  "safety",
  "products",
  "blog",
  "setup",
];
/** Section copy when FAQ list is scoped to the current page (not /faq/). */ export const CONTEXTUAL_FAQ_SECTION_COPY =
  {
    eyebrow: "FAQ",
    title: "Questions about this page",
    subtitle:
      "Answers tied to what you are reading, visit the FAQ page for every topic.",
  } as const;
export function faqFilterTopicsForItems(items: SiteFaqItem[]): FaqTopic[] {
  const present = new Set(items.map((item) => item.topic));
  const topics: FaqTopic[] = ["all"];
  for (const topic of SITE_FAQ_FILTER_TOPICS) {
    if (topic !== "all" && present.has(topic)) topics.push(topic);
  }
  return topics;
}
export function getProductFaqs(
  slug: string,
  kind: "tier" | "utility",
): SiteFaqItem[] {
  const general = siteFaqs.filter(
    (f) =>
      !f.scopes &&
      ["setup", "safety", "plans", "esp", "scripts"].includes(f.topic),
  );
  const scoped = siteFaqs.filter((f) => f.scopes?.includes(slug));
  const tierCompare = siteFaqs.filter((f) =>
    ["rank-lite-vs-pro", "compare-plans", "undetected", "anti-cheat-update"].includes(
      f.id,
    ),
  );
  const combined =
    kind === "tier"
      ? [...scoped, ...tierCompare, ...general.slice(0, 8)]
      : [...scoped, ...general.slice(0, 6)];
  const seen = new Set<string>();
  return combined.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}
const blogTopicFaqs: Record<string, SiteFaqItem[]> = {
  Guides: [
    {
      id: "blog-guide-start",
      topic: "blog",
      icon: "faqBlogGuideStart",
      q: "Should I use practice-mode commands in live Community servers or Competitive?",
      a: a(
        "No. community servers-mode and offline trainer tools only work when you host community servers offline. Live Competitive, matches and team fights need separate league cheats from cheatslol.com tiers, and carries ban risk.",
      ),
    },
    {
      id: "blog-guide-tier",
      topic: "blog",
      icon: "faqBlogGuideTier",
      q: "Which tier matches this guide?",
      a: `ESP and radar topics → ${lite}. Aim-control topics → ${pro}. Skin and other utilities have separate product details.`,
    },
    {
      id: "blog-guide-status",
      topic: "blog",
      icon: "faqBlogGuideStatus",
      q: "Is this guide still valid after a patch?",
      a: a(
        "Check the article date and the status line. Patch-day articles note when modules change, Discord #status has the latest build notes after each league update or major patch.",
      ),
    },
  ],
  Setup: [
    {
      id: "blog-setup-loader",
      topic: "blog",
      icon: "faqBlogSetupLoader",
      q: "Where do I download the loader?",
      a: a(
        "Only from your operator portal after checkout, not from third-party links in comments or DMs.",
      ),
    },
    {
      id: "blog-setup-lobby",
      topic: "blog",
      icon: "faqBlogSetupLobby",
      q: "Should I test in the community servers first?",
      a: a(
        "Yes. Load conservative presets in community servers or low-pop bot matches before busy matches, official servers and PvPs. Tune aim FOV, smoothing and ESP distance caps over several sessions.",
      ),
    },
  ],
  Features: [
    {
      id: "blog-features-modules",
      topic: "blog",
      icon: "faqBlogGuideTier",
      q: "Are all modules in this article on every tier?",
      a: `No. Lite and ${pro} list different awareness and aim options. Utilities may be separate. Confirm the current module list before checkout.`,
    },
  ],
  Updates: [
    {
      id: "blog-updates-anti-cheat",
      topic: "blog",
      icon: "faqBlogSecVac",
      q: "How fast do builds update after a league patch?",
      a: `Update timing varies. Ask support for the latest compatibility check before launching a third-party tool, and see ${guidePatch}.`,
    },
  ],
  Troubleshooting: [
    {
      id: "blog-trouble-anti-cheat",
      topic: "blog",
      icon: "faqBlogSecVac",
      q: "Is a anti-cheat error always a ban?",
      a: a(
        "No. Start with Windows PC file verification, a anti-cheat reinstall and a clean restart. A ban message names the account or hardware; startup errors usually do not.",
      ),
    },
  ],
  Security: [
    {
      id: "blog-sec-anti-cheat",
      topic: "blog",
      icon: "faqBlogSecVac",
      q: "Does this article guarantee availability status?",
      a: a(
        "No article guarantees availability or account safety. Ask support for the most recent compatibility verification.",
      ),
    },
  ],
};
const defaultBlogFaqs: SiteFaqItem[] = [
  {
    id: "blog-default-1",
    topic: "blog",
    icon: "faqBlogDefault1",
    q: "Are blog guides official product documentation?",
    a: `Articles explain workflows and link to Lite and Pro and the ${link("checkout-ready products overview", ROUTES.products)}. Feature lists on product pages are authoritative for checkout.`,
  },
  {
    id: "blog-default-2",
    topic: "blog",
    icon: "faqBlogDefault2",
    q: "Need help applying this guide?",
    a: a(
      "Open Discord with your order email and the article slug. Staff reference the same portal presets mentioned in guides.",
    ),
  },
  {
    id: "blog-default-3",
    topic: "blog",
    icon: "faqBlogDefault3",
    q: "Will settings in this article work next patch?",
    a: a(
      "Check status after league update. Portal presets update with patch notes, reload configs instead of copying old sliders.",
    ),
  },
];
export function getBlogFaqs(tag: string, slug: string): SiteFaqItem[] {
  const topicFaqs = blogTopicFaqs[tag] ?? [];
  const slugHints: SiteFaqItem[] = [];
  if (
    slug.includes("map-hack") ||
    slug.includes("esp") ||
    slug.includes("map-overlay") ||
    slug.includes("zoom")
  ) {
    slugHints.push({
      id: "blog-slug-esp",
      topic: "esp",
      icon: "faqBlogSlugEsp",
      q: "Which tier covers ESP and map overlay from this article?",
      a: `${lite} includes Player ESP, Player and pack ESP, map overlay and FOV hack. ${pro} adds aim assist on the same overlay stack.`,
    });
  }
  if (
    slug.includes("script") ||
    slug.includes("combo") ||
    slug.includes("shot timing") ||
    slug.includes("aim")
  ) {
    slugHints.push({
      id: "blog-slug-scripts",
      topic: "scripts",
      icon: "faqBlogSlugScripts",
      q: "Which tier includes the combat assist and shot timing modules in this article?",
      a: `${pro} and ${pro} ship aim assist, target select and shot timing assist. ${lite} is ESP and map overlay only.`,
    });
  }
  if (slug.includes("hwid") || slug.includes("ban") || slug.includes("anti-cheat")) {
    slugHints.push({
      id: "blog-slug-hwid",
      topic: "products",
      icon: "faqBlogSlugHwid",
      q: "Does this article replace HWID or UGC products?",
      a: `Recovery and anti-cheat guides complement ${link("HWID recovery product details", productPath("hwid-spoofer"))} and ${link("UGC case-tracking page", productPath("ugc"))}, read product pages for workflow scope and realistic outcomes.`,
    });
  }
  if (slug.includes("stream")) {
    slugHints.push({
      id: "blog-slug-stream",
      topic: "esp",
      icon: "faqStreamProof",
      q: "Does stream-proof mode hide everything from OBS?",
      a: `It hides the cheat overlay on supported capture methods. Always record a local test with your exact OBS scene first, see the ${guideStream}.`,
    });
  }
  if (slug.includes("skin")) {
    slugHints.push({
      id: "blog-slug-skin",
      topic: "products",
      icon: "faqSkinChanger",
      q: "Do other players see my changed skins?",
      a: `No. ${skinAlt} is a local preview on your client; other players see your real inventory.`,
    });
  }
  return [...slugHints, ...topicFaqs, ...defaultBlogFaqs].slice(0, 8);
}
export const compareRows = [
  {
    feature: "Player ESP (boxes, names, stamina)",
    icon: "comparePlayerEsp" as const,
    lite: true,
    pro: true,
  },
  {
    feature: "Player outlines & team tags",
    icon: "skeletonEsp" as const,
    lite: true,
    pro: true,
  },
  {
    feature: "Role & opponent ESP",
    icon: "lootEsp" as const,
    lite: true,
    pro: true,
  },
  {
    feature: "Map overlay",
    icon: "compareMinimapHack" as const,
    lite: true,
    pro: true,
  },
  {
    feature: "FOV camera hack",
    icon: "compareZoomHack" as const,
    lite: true,
    pro: true,
  },
  {
    feature: "Stream Proof overlay",
    icon: "compareStreamproof" as const,
    lite: true,
    pro: true,
  },
  {
    feature: "Cloud config backup",
    icon: "compareCloudBackup" as const,
    lite: true,
    pro: true,
  },
  {
    feature: "Precision combat assist / aim assist",
    icon: "featureaimbot" as const,
    lite: false,
    pro: true,
  },
  {
    feature: "Aim assist (smoothed)",
    icon: "softAim" as const,
    lite: false,
    pro: true,
  },
  {
    feature: "Target select (head/chest/body)",
    icon: "boneSelect" as const,
    lite: false,
    pro: true,
  },
  {
    feature: "Shot FOV & target selector",
    icon: "compareTargetSelector" as const,
    lite: false,
    pro: true,
  },
  {
    feature: "Shot timing / power-bar assist",
    icon: "noRecoil" as const,
    lite: false,
    pro: true,
  },
  {
    feature: "Playstyle profiles (matches, official servers, community servers)",
    icon: "stepCrosshair" as const,
    lite: false,
    pro: true,
  },
  {
    feature: "Timed shot helper",
    icon: "triggerBot" as const,
    lite: false,
    pro: true,
  },
  {
    feature: "objective helpers",
    icon: "compareAutoFarm" as const,
    lite: false,
    pro: false,
  },
  {
    feature: "Full minimap overlay suite",
    icon: "uavMapOverlay" as const,
    lite: false,
    pro: false,
  },
  {
    feature: "Skin unlock (Unlock All)",
    icon: "compareSkinChanger" as const,
    lite: false,
    pro: false,
  },
  {
    feature: "Priority patch queue",
    icon: "comparePriorityPatch" as const,
    lite: false,
    pro: false,
  },
  {
    feature: "Direct Discord support",
    icon: "compareDevSupport" as const,
    lite: false,
    pro: false,
  },
];
