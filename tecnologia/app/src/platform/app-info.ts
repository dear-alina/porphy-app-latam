// What the app knows about itself: the installed version (RF-45) and whether there is connection right now.
export type AppInfo = {
  version(): string; // «1.2.0»
  isOnline(): Promise<boolean>;
};
