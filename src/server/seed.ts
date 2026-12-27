import type { Project, ReleaseFile } from "@/lib/catalog";

const guide = "https://monster-hunter-tri-android-apk.vercel.app/";
const triRelease = "https://github.com/Dling11/monster_hunter_tri_emulator/releases/download/rowell-1.4.14/";
const triGameFiles: ReleaseFile[] = [{
  id: "game-data", label: "Open game download", description: "European / PAL edition · RVZ", provider: "Romsfun", enabled: true,
  url: "https://romsfun.com/download/monster-hunter-3-tri-id1-13483/2",
}];
const bvoMap: ReleaseFile = {
  id: "bvo-map", label: "Open BVO 5.0 map on Epic War",
  description: "BVONewWorld5fix02.w3x · BVO New World 5.0", enabled: true,
  url: "https://www.epicwar.com/maps/342305/",
};

export const initialApps: Project[] = [
  {
    slug: "warcraft-iii-bvo", title: "Warcraft III Mobile", category: "Warcraft",
    summary: "BVO 5.0, Fight of Characters, and DotA 1 on Android.",
    description: "Play Bleach vs One Piece 5.0, DotA 1 and Fight of Characters on Android with joystick controls and a customizable HUD.",
    cover: "/art/bvo-gameplay.png", icon: "/art/bvo-icon.png", status: "published", featured: true,
    videos: [
      { id: "Kg98LGKv1Xw", title: "Playing Warcraft III With Friends on Android! | BVO 5.0 LAN Multiplayer" },
      { id: "hUtT3JYmn1g", title: "Warcraft III Mobile – Bleach vs One Piece 5.0 | PAIN Full Game Showcase (2026)" },
      { id: "3hKe3eoEcV8", title: "Warcraft III on Android · Shadow Fiend & Meepo with Nikushimi19" },
    ],
    editions: [
      {
        id: "warcraft-131", label: "1.31.1 · Current",
        notice: { title: "Warcraft III 1.31.1 game data", detail: "Already using 1.31.1? Just update the APK. New players can import the ZIP directly in the app." },
      },
      {
        id: "classic-127", label: "1.27b · Legacy",
        onlyFileId: "game-data",
      },
    ],
    releases: [
    {
      id: "v194", edition: "warcraft-131", name: "Warcraft III Mobile v341", version: "v341",
      platform: "Android", sizeMb: 7.02, status: "published",
      createdAt: "2026-12-07T00:00:00Z", releasedOn: "2026-12-27", updatedOn: "2026-12-27",
      notes: "FOCS 9.6D05\n• Fixed Zombie Bear damage at higher ranks.\n• Added skill damage, stat multipliers, transformation HP and summon details.\n• Fixed Luffy’s Boundman timer, King Kong Gun duel exits and post-duel shopping.\n• Smoothed dashes for Saitama, Clare and Rock Lee. Dashes stop on release.\n• Added form timers and removed delays from Serious Mode and Awakening.\n• Fixed Rock Lee’s sprint and lingering punch and lightning effects.\n• Raised the dungeon limit from 156 to 188 monsters. Re-entry cooldown is now 2 seconds.\n• Improved gate targeting, including both upper miniboss gates. Attack favors dungeon monsters over lane creeps.\n• Added joystick hero selection, walk-in portals and Patrol. Kept tap selection and the compact Wisp layout.\n• Made match rules and duel timers easier to read.\n\nBVO New World 5.0\n• Fixed Battle Fury cleave against armored targets and overlapping critical hits.\n• Fixed lifesteal when switching creeps and orb priority after item swaps.\n• Corrected stacking for attack speed, HP regeneration and mana regeneration.\n• Added previews for all 240 hero skills and updated 125 item descriptions.\n• Fixed missed skill swipes. Joystick movement can interrupt a chase.\n• Restored Meteor Storm’s full range and fixed terrain after Ice Age.\n• Hosts can set match rules after switching seats.\n\nControls and LAN\n• Skill previews show the current rank and keep titles visible.\n• HP bars show regeneration and timed healing, including DotA bottles, salves and runes.\n• Fixed Cancel appearing during attacks and automatic transformations.\n• Grouped lobby seats by team. Players can change teams and hosts can move guests to open seats.\n• Improved stability when spell effects are missing.\n\nLAN players need the same APK and map.",
      download: {
        url: "https://www.mediafire.com/file/9etjikodry8hg8x/Warcraft-III-Mobile-v341.apk/file",
        enabled: true, label: "Download v341 APK",
      },
      files: [
        {
          id: "game-data", label: "Download 1.31.1 game data",
          description: "WARCRAFT3.zip · 2.02 GB · Warcraft III 1.31.1.12164",
          url: "https://www.mediafire.com/file/o16sz59u3hc742w/WARCRAFT3.zip/file?action=check",
          provider: "MediaFire", enabled: true,
        },
        bvoMap,
        {
          id: "focs-map", label: "Download Fight of Characters map",
          description: "FOCS3 Another 9.6D05(UPD).w3x · 16.49 MB",
          url: "https://www.mediafire.com/file/8tn7ug3j8161c8m/FOCS3_Another_9.6D05%2528UPD%2529.w3x/file",
          provider: "MediaFire", enabled: true,
        },
        {
          id: "dota-map", label: "Download DotA 1 AI map",
          description: "DotA AI v6.90G ENG v4.1.w3x · 7.98 MB",
          url: "https://www.mediafire.com/file/cb97rpwsfpzb8o5/DotA_AI_v6.90G_ENG_v4.1.w3x/file",
          provider: "MediaFire", enabled: true,
        },
      ],
      guide: { enabled: true },
      setup: [
        "Install the v341 APK and open Warcraft III Mobile.",
        "Download WARCRAFT3.zip above. Open Game data → Import ZIP, then choose the ZIP from Downloads. The app extracts it for you.",
        "Download the BVO 5.0, Fight of Characters, or DotA 1 AI map above. Tap Import map and select the .w3x file.",
        "Tap Start game, open Custom Game, and pick your imported map.",
      ].join("\n"),
    },
    {
      // Keep the release key stable so shared download and setup links survive updates.
      id: "v102", edition: "classic-127", name: "Warcraft III Classic Test", version: "v107",
      platform: "Android", sizeMb: 7, status: "published",
      createdAt: "2026-11-27T12:38:29Z", releasedOn: "2026-11-29",
      notes: "This is the previous build from the Classic 1.27b setup tutorial.",
      download: { url: "https://www.mediafire.com/file/u67m9zt71h6ly4a/Warcraft-III-BVO-Classic-Test-v107.apk/file", enabled: true, label: "Download v107 APK" },
      files: [
        {
          id: "game-data", label: "Download 1.27b game data",
          description: "Warcraft 3 updated.zip · 1.52 GB · Classic 1.27b", provider: "MediaFire", enabled: true,
          url: "https://www.mediafire.com/file/31b1cupqppf2zk9/Warcraft_3_updated.zip/file?action=check",
        },
        bvoMap,
      ],
      guide: { enabled: true },
      setup: [
        "Install the v107 APK and open the Warcraft III – BVO launcher.",
        "Download the Classic 1.27b game ZIP above. Tap Set up → Import ZIP in the app and select it from Downloads. The app unpacks and checks it automatically.",
        "If the map is missing, download BVONewWorld5fix02.w3x from Epic War and import it with the launcher’s map import option.",
        "Start the game and choose Custom Game → Maps → download → BVO New World 5.0.",
      ].join("\n"),
    }],
  },
  {
    slug: "monster-hunter-tri", title: "Monster Hunter Tri", category: "Monster Hunter",
    summary: "Standard Android, 32-bit Low Spec, and Windows downloads.",
    description: "Choose the build for your device, then get the European/PAL game file and follow the setup guide.",
    cover: "/art/tri-icon.png", icon: "/art/tri-icon.png", status: "published", featured: false,
    shared: {
      files: triGameFiles,
      guide: { url: guide + "#setup-guide", enabled: true },
      setup: [
        "Install the APK for your phone’s architecture. On Windows, extract the ZIP into its own folder and start the app.",
        "Choose your European/PAL RVZ or ISO. Extract ZIP or RAR game archives first.",
        "Keep the app open until the first import finishes. Leave room for the game and extracted data.",
        "Low Spec has a separate MH3_Low_Spec folder. Use save export and import to move progress between editions.",
      ].join("\n"),
    },
    releases: [
      {
        id: "android", name: "Android · 64-bit", version: "1.4-rowell.14", platform: "Android",
        requirements: "Android 10+ · ARM64 · OpenGL ES 3.0", sizeMb: 20.8, status: "published",
        createdAt: "2026-11-11T15:56:34Z", releasedOn: "2026-11-11",
        notes: "Gameplay stability update. Save in Tri before updating. Physical gameplay testing is pending.",
        features: ["English settings", "Touch & combo controls", "Solo speed up to 1.5×"],
        releaseNotesUrl: "https://github.com/Dling11/monster_hunter_tri_emulator/releases/tag/rowell-1.4.14",
        download: { url: triRelease + "MH3_Rowell_Dev-arm64.apk", enabled: true, label: "Download 64-bit APK" },
        guide: { url: guide + "#setup-guide", enabled: true },
      },
      {
        id: "low-spec", name: "Android · 32-bit Low Spec", version: "0.1-low-spec.2", platform: "Android",
        requirements: "Android 10+ · ARMv7 · OpenGL ES 3.0", sizeMb: 20.4, status: "published",
        createdAt: "2026-11-09T23:33:16Z", releasedOn: "2026-11-10",
        notes: "Experimental build. Requires 32-bit app support. Physical-phone performance is still being tested.",
        features: ["30 FPS default", "Lower resolution", "Separate app and saves"],
        download: { url: "https://rowell-mode-app.vercel.app/download/mh-tri-low-spec/android", enabled: true, label: "Download 32-bit APK" },
        guide: { url: guide + "#setup-guide", enabled: true },
      },
      {
        id: "windows", name: "Windows · 64-bit", version: "1.4-rowell.14", platform: "Windows",
        requirements: "Windows 10/11 · x64", sizeMb: 20.2, status: "published",
        createdAt: "2026-11-11T15:56:34Z", releasedOn: "2026-11-11",
        notes: "Extract the ZIP into its own folder, then open the app. Your game image is separate.",
        features: ["Keyboard controls", "Editable key bindings", "Portable ZIP"],
        download: { url: triRelease + "MH3-Rowell-Windows-x64.zip", enabled: true, label: "Download Windows ZIP" },
        guide: { url: guide + "#setup-guide", enabled: true },
      },
    ],
  },
  {
    slug: "monster-hunter-3-ultimate", title: "Monster Hunter 3 Ultimate", category: "Monster Hunter",
    summary: "Native Android installer, game files, and setup guide.",
    description: "Install the community Native port by khorne-hub, then choose the folder containing your extracted USA game image.",
    cover: "/art/mh3u-logo.webp", icon: "/art/mh3u-logo.webp", status: "published", featured: false,
    releases: [{
      id: "android", name: "MH3U Native", version: "1.0.2.1", platform: "Android",
      requirements: "Android 9+ · ARM64 · Vulkan", sizeMb: 8.7, status: "published",
      createdAt: "2026-11-23T16:56:25Z", releasedOn: "2026-11-24",
      notes: "Updating from 1.0.2? Install over your existing official app and keep using your current game code.",
      download: {
        url: "https://github.com/khorne-hub/3u-native/releases/download/v1.0.2.1/MH3U-1.0.2.1.apk",
        enabled: true, label: "Download Android APK",
      },
      files: [{
        id: "game-data", label: "Open MH3U game file", description: "USA · 3DS · Romsfun", enabled: true,
        url: "https://romsfun.com/download/monster-hunter-3-ultimate-2-1-42910/2",
      }],
      guide: { url: guide + "mh3u/", enabled: true },
      setup: [
        "Install the APK and extract your compatible USA 3DS game if it is in an archive.",
        "Open the app, allow file access, and select the folder containing your .3ds or .cci image.",
        "Choose Build on this phone → Build. Keep internet access on for the first tool download, then tap Play after the build.",
      ].join("\n"),
    }],
  },
  {
    slug: "monster-hunter-4-ultimate", title: "Monster Hunter 4 Ultimate", category: "Monster Hunter",
    summary: "Two Android editions with separate setup guides.",
    description: "Choose the Native port by khorne-hub or the customized AzaharPlus edition. Each has its own installer and setup guide.",
    cover: "/art/mh4u-gameplay.webp", icon: "/art/mh4u-logo.jpg", status: "published", featured: false,
    editions: [
      {
        id: "mh4u-native", label: "Native port", preview: "/art/mh4u-gameplay.webp",
        previewAlt: "MH4U Native gameplay with gold touch controls",
      },
      {
        id: "mh4u-azahar", label: "Customized Azahar", preview: "/art/mh4u-azahar-gameplay.webp",
        previewAlt: "Customized Azahar gameplay with teal touch controls",
      },
    ],
    releases: [
      {
        id: "android", edition: "mh4u-native", name: "MH4U Native", version: "1.0.1.1", platform: "Android",
        requirements: "Android 9+ · ARM64 · Vulkan", sizeMb: 7.7, status: "published",
        createdAt: "2026-11-18T01:47:22Z", releasedOn: "2026-11-18",
        notes: "Community native port by khorne-hub. This build includes a gathering crash fix and the lighter Brick graphics mode.",
        download: { url: "https://github.com/khorne-hub/4u-native/releases/download/v1.0.1.1/MH4U-1.0.1.1.apk", enabled: true, label: "Download Native APK" },
        files: [{
          id: "game-data", label: "Open Native game files",
          description: "USA game and matching files · APKVision archive page", enabled: true,
          url: "https://apkvision.org/games/monster-hunter-4-ultimate-135599/download/v0.1.8-obb/",
        }],
        guide: { url: guide + "mh4u/#mh4u-setup-guide", enabled: true },
        setup: [
          "Install the Native APK. For updates, back up your save and install over your existing Native app.",
          "Extract your compatible game files and select the extracted game folder when prompted.",
          "If the app asks for a matching code library, follow the Build on this phone prompt.",
        ].join("\n"),
      },
      {
        id: "azahar", edition: "mh4u-azahar", name: "MH4U · Customized Azahar", version: "1.0.17", platform: "Android",
        requirements: "Android 10+ · ARM64 · Vulkan", sizeMb: 16.3, status: "published",
        createdAt: "2026-11-10T12:39:32Z", releasedOn: "2026-11-10",
        notes: "Customized AzaharPlus build with a touch interface. It appears as Monster Hunter 4 on Android.",
        download: { url: "https://github.com/Dling11/MH4-ULTIMATE/releases/download/rowell-1.0.17/Monster-Hunter-4-1.0.17.apk", enabled: true, label: "Download Azahar APK" },
        files: [
          {
            id: "game-data", label: "Open Azahar game files on Ziperto",
            description: "USA image · three matching archive parts", enabled: true,
            url: "https://www.ziperto.com/monster-hunter-4-ultimate-3ds-decrypted-rom/",
          },
          {
            id: "game-alternate", label: "Open Azahar game file on Romsfun",
            description: "Alternative download · single USA archive", enabled: true,
            url: "https://romsfun.com/download/monster-hunter-4-ultimate-72059-42763/2",
          },
        ],
        guide: { url: guide + "mh4u/#mh4u-azahar", enabled: true },
        setup: [
          "Install the customized APK and open Monster Hunter 4.",
          "Tap Add game and select your decrypted USA .3ds, .cci, or .cxi image.",
          "You can also import a supported ZIP or 7Z. Extract split archives before importing.",
        ].join("\n"),
      },
    ],
  },
];
