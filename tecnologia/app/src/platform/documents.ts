// Files the person takes out of the app: the card's PDF, the export `.zip`, an event's `.ics` (RF-46, RF-28).
// Everything is written in the app's cache and leaves only through the phone's own share sheet or mail app.
export type ShareOutcome = 'opened' | 'unavailable';

export type Documents = {
  // Renders the HTML to a PDF named `fileName`; answers the file's address.
  htmlToPdf(html: string, fileName: string): Promise<string>;
  // Writes a file in the cache; answers its address.
  writeFile(fileName: string, content: Uint8Array | string): Promise<string>;
  // Opens the phone's share sheet with the file.
  share(uri: string, opts: { mimeType: string; title: string }): Promise<ShareOutcome>;
  // Opens the phone's mail app with the subject, the body and the files attached. Nothing is sent by the app.
  mail(opts: { subject: string; body: string; attachments: readonly string[] }): Promise<ShareOutcome>;
  remove(uri: string): Promise<void>;
};
