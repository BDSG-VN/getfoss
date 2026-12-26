import type { CategoryId } from "./categories";

/** Our own advice for each category page: what to decide before picking an app. Categories without text here carry no ads and stay out of search. */
export const CATEGORY_GUIDES: Partial<Record<CategoryId, { intro: string; points: { h: string; p: string }[]; guides: string[] }>> = {
  ai: {
    intro: "AI apps differ most in where the model runs. That one choice decides what it costs, how fast it is and who can read what you type.",
    points: [
      { h: "Local or hosted model", p: "An app that runs a model on your own computer keeps your text there and works offline, but it needs plenty of memory, and a graphics card helps a lot. An app that connects to a hosted model runs on any machine. Your text then goes to that provider, and you usually pay for use through an API key." },
      { h: "Check what an agent may do", p: "Coding and computer-use agents can change files and run commands. Look for a setting that asks before each action, try the tool in a copy of your project first, and give it only the keys and folders it needs." },
      { h: "The app’s license is not the model’s", p: "An open-source client can still load a model with its own terms, and some of those limit commercial use. Read both before you build on it." },
    ],
    guides: ["open-source-licenses-explained", "self-hosting-for-beginners"],
  },
  developer: {
    intro: "Developer tools reward patience: you use them for hours a day, so small habits matter more than a long feature list.",
    points: [
      { h: "Keep your settings portable", p: "Prefer tools that store their configuration in plain text files. You can keep those in a Git repository, move them to a new machine in minutes and undo a change that went wrong." },
      { h: "Look at how releases are made", p: "A tool that touches your source code and credentials deserves a closer look than a wallpaper app. Regular releases, a changelog and published checksums are good signs. So is an issue tracker where maintainers answer." },
      { h: "Database and API clients", p: "Check where the app saves passwords and tokens. The system keychain is better than a plain file, and a read-only account is the safest way to try a new client on real data." },
    ],
    guides: ["verify-download-checksum-sha256", "report-bugs-and-contribute-to-open-source"],
  },
  media: {
    intro: "Start with the files you already have. A player that handles your formats and keeps your library in order will outlast one with a nicer first screen.",
    points: [
      { h: "Local library or home server", p: "A plain player reads files from the device and needs no setup. A media server holds the collection in one place and streams it to your phone and TV, but somebody has to run it, update it and back it up." },
      { h: "Formats and tags", p: "Try a few of your odd files before moving everything: high-resolution audio, subtitles, very long recordings. For music, check that the app reads the tags in the files and does not rewrite them without asking." },
      { h: "Stay on the right side of copyright", p: "The software being open source says nothing about the media you play in it. Use it with files you own or have permission to use." },
    ],
    guides: ["self-hosting-for-beginners", "back-up-self-hosted-apps"],
  },
  productivity: {
    intro: "Notes and tasks pile up for years, so the way out of an app matters as much as the way in.",
    points: [
      { h: "Ask how you would leave", p: "Apps that save plain text or Markdown files can be replaced any time. Those with their own database need a good export. Run the export on your first day and open the result: that shows what you would really keep." },
      { h: "How sync works", p: "Some apps sync through the maker’s service, some through a server you run, and some leave it to a shared folder. A shared folder is simple, but editing the same note on two devices at once can create conflicting copies." },
      { h: "Fewer features, used daily", p: "An all-in-one workspace replaces several apps but takes time to set up. If you mostly write short lists, a small app that opens instantly will probably serve you better." },
    ],
    guides: ["open-source-alternatives-to-popular-apps", "naazhi-notes-tasks-journal-workspace"],
  },
  privacy: {
    intro: "A privacy tool asks for more trust than most apps, because it sits between you and your secrets. Open code helps, but only when someone looks at it.",
    points: [
      { h: "Know what a VPN changes", p: "A VPN hides your traffic from the local network and shows websites a different address. It also moves your trust to whoever runs the server. It does not make you anonymous, and it does not stop tracking by accounts you are signed in to." },
      { h: "Password managers", p: "Before you move in, test three things: an export you can read, a way back in if you lose your phone, and how the vault is synced. Write the main password down and keep it somewhere safe at home." },
      { h: "Prefer reviewed projects", p: "Look for a published security audit, a page that explains how to report vulnerabilities and a recent release. For this kind of software, an abandoned project is a reason to walk away." },
    ],
    guides: ["is-this-open-source-project-maintained", "verify-download-checksum-sha256"],
  },
  system: {
    intro: "System tools run with more rights than ordinary apps, so a mistake costs more. Change one thing at a time and know how to undo it.",
    points: [
      { h: "Back up before cleaning or tweaking", p: "Cleaners and debloat scripts delete things and switch services off. Create a restore point or a backup first, read the list of what will be removed, and skip anything you don’t recognise." },
      { h: "Expect permission prompts", p: "Window managers, clipboard tools and launchers often need accessibility or screen-recording access. That is normal for what they do. It also means they could see everything on screen, so install them only from the project’s own releases." },
      { h: "After a system update", p: "Tools that hook deeply into the system can break when Windows, macOS or Android changes. Check the project’s issues before a big update if you depend on one." },
    ],
    guides: ["windows-smartscreen-and-macos-gatekeeper-warnings", "back-up-self-hosted-apps"],
  },
  servers: {
    intro: "Hosting a service yourself means you decide where the data lives. It also makes you the person who fixes it on a Sunday evening.",
    points: [
      { h: "Begin with something you can lose", p: "Run a dashboard or an uptime monitor first. You will learn about volumes, ports and updates before your photos or passwords depend on them." },
      { h: "Read the hardware needs", p: "A small service is happy on an old laptop or a single-board computer. Search indexes, video conversion and machine-learning features are not. Check that images exist for your processor type, since many small boards use ARM." },
      { h: "Keep it off the open internet", p: "Reach your services through a VPN where you can. If one has to be public, put it behind HTTPS with a login, and update it promptly. Then test that your backup restores." },
    ],
    guides: ["docker-compose-self-hosting-basics", "back-up-self-hosted-apps"],
  },
  network: {
    intro: "Remote-control and file-sharing tools open a door into a device. The good ones make it clear who can come through it.",
    points: [
      { h: "Direct or through a relay", p: "Devices on the same network can usually talk directly. Over the internet, many tools pass traffic through a relay server when a direct connection fails. Check who runs that relay, whether the traffic is encrypted from end to end, and whether you can host your own." },
      { h: "Lock down remote desktops", p: "Set a long password, allow only known devices, and turn unattended access off when you don’t need it. Nobody honest will phone you and ask you to install a remote-control app." },
      { h: "Sync is not backup", p: "A sync tool copies deletions too. If a file matters, keep another copy that the sync cannot reach, or turn on file versions if the app has them." },
    ],
    guides: ["back-up-self-hosted-apps", "windows-installers-exe-msi-portable"],
  },
  communication: {
    intro: "A chat app is only as useful as the people on it. Pick the network first, then the app you like best for it.",
    points: [
      { h: "Client or network", p: "Some projects here are alternative apps for a service you already use. Others are a whole network of their own, such as Matrix or the fediverse, where several servers work together and you choose one." },
      { h: "Rules for unofficial clients", p: "An unofficial app may miss features, and some services restrict third-party clients in their terms. Read those terms before signing in with an account you can’t afford to lose." },
      { h: "What encryption covers", p: "End-to-end encryption protects the content of messages. Servers can often still see who talks to whom and when. Check whether group chats and backups are encrypted as well, because they are common gaps." },
    ],
    guides: ["android-app-sources-compared", "open-source-alternatives-to-popular-apps"],
  },
  graphics: {
    intro: "Photo and design tools are easy to try and hard to switch, because projects are saved in formats other programs may not open.",
    points: [
      { h: "Check the files you exchange", p: "If clients or colleagues send you layered files, open a real one before committing. Export to common formats such as PNG, SVG and PDF usually works everywhere; opening another program’s own format often loses something." },
      { h: "Keep your originals", p: "Prefer editors that leave the original photo untouched and save edits separately. For a gallery or photo server, confirm that it can read your existing folders without moving them." },
      { h: "Hardware makes a difference", p: "Large canvases and 3D scenes need memory and a capable graphics card. If you draw, test your tablet’s pressure support early, since it depends on the operating system as well as the app." },
    ],
    guides: ["open-source-alternatives-to-popular-apps", "foss-vs-open-source-vs-freeware"],
  },
  reading: {
    intro: "A good reader disappears while you read. Choose by format first, then by how it remembers your place.",
    points: [
      { h: "Formats", p: "EPUB adapts its text to the screen and suits phones. PDF keeps a fixed page, which is better on a tablet or a computer. Comics often come as CBZ or CBR files. Books with copy protection generally won’t open in open-source readers." },
      { h: "Keeping your place on several devices", p: "Some readers sync progress through a server you run, others not at all. If you switch between phone and tablet, try that before importing the whole library." },
      { h: "News with RSS", p: "An RSS reader shows new posts from the sites you choose, in order and without a feed deciding for you. You can export the list of subscriptions as an OPML file and take it to another reader." },
    ],
    guides: ["android-app-sources-compared", "install-android-apk-from-github"],
  },
  games: {
    intro: "Open-source games and gaming tools range from complete games to launchers and emulators. What you need to supply yourself varies a lot.",
    points: [
      { h: "Engine or whole game", p: "Some projects rebuild only the engine of an older game, and you add the data files from a copy you own. The project page says which files it expects. A complete game needs nothing else." },
      { h: "Emulators and the law", p: "An emulator is a program that imitates a console. Games for it are protected by copyright, and the rules on copying even your own discs differ by country. GetFoss does not link to game files." },
      { h: "Play with others", p: "For multiplayer, everybody normally needs the same version. Check when the last release came out and whether public servers are still running before you invite friends." },
    ],
    guides: ["is-this-open-source-project-maintained", "windows-installers-exe-msi-portable"],
  },
};
