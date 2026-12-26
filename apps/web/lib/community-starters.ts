import type { Post } from "./community";
import type { TopicId } from "./community-shared";

/** The GetFoss team's opening questions: what the community holds until the first visitor posts, and saved with that post. */
const THREADS: { id: string; topic: TopicId; repo?: string; title: string; body: string; pinned?: boolean }[] = [
  {
    id: "5a10000001", topic: "general", pinned: true, title: "Welcome: what do you want from GetFoss?",
    body: "This is the place to talk about the apps listed here, ask for help and suggest changes to the site.\n\nTell us which open-source app you use most and what is missing from GetFoss. You don’t need an account, and your name is optional.",
  },
  {
    id: "5a10000002", topic: "apps", repo: "Setups-Works/Naazhi", title: "Naazhi: which part should we improve next?",
    body: "We make Naazhi, so we would like to hear this directly. It has notes, tasks, a journal, chat and a calendar in one account.\n\nWhich of these do you open every day, and which one gets in your way? If you tried Naazhi and stopped, the reason helps us most.",
  },
  {
    id: "5a10000003", topic: "apps", repo: "nitheeshdr/openwidget-ai", title: "OpenWidget AI: what widget did you ask for, and did it work?",
    body: "We make OpenWidget AI, an Android app that builds a home-screen widget from a description.\n\nPost the description you typed and what came out. Descriptions that gave a wrong or odd widget are the most useful, because we can use them to fix the app.",
  },
  {
    id: "5a10000004", topic: "apps", repo: "immich-app/immich", title: "Immich: how do you back up the server itself?",
    body: "Immich keeps your photo library on your own server, so the server needs a backup of its own: both the photo files and the database.\n\nWhat do you use for that, how often does it run, and have you ever restored from it?",
  },
  {
    id: "5a10000005", topic: "apps", repo: "rustdesk/rustdesk", title: "RustDesk: public server or your own?",
    body: "RustDesk works with its public servers, and you can also run your own.\n\nIf you host one, was it worth the setup? Which connection problems did it solve, and which ones stayed?",
  },
  {
    id: "5a10000006", topic: "alternatives", title: "Which closed app have you not been able to replace?",
    body: "Name one app you still use only because you found no open-source replacement, and the one feature that keeps you there.\n\nSomeone here may know an app that does it.",
  },
  {
    id: "5a10000007", topic: "help", title: "APK won’t install? Post these details",
    body: "To get a useful answer about an install problem, include:\n\n1. The app and the version you downloaded\n2. Your phone model and Android version\n3. The exact message on the screen\n4. Whether another copy of the app is already installed, for example from Google Play\n\nThe last one matters because Android refuses an update that is signed with a different key.",
  },
];

export const starterThreads = (): Post[] =>
  THREADS.map((t) => ({ ...t, kind: "thread", status: "live", at: "2026-12-27T06:00:00.000Z", name: "GetFoss team", team: true, checked: true, up: [], reports: [] }));
