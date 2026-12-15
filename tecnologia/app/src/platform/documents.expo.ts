import { File, Paths } from 'expo-file-system';
import * as MailComposer from 'expo-mail-composer';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { Documents } from './documents';

// The app's cache: Android may clear it, and each file is removed after it was shared.
const cacheFile = (fileName: string) => new File(Paths.cache, fileName);

export function createExpoDocuments(): Documents {
  return {
    async htmlToPdf(html, fileName) {
      const { uri } = await Print.printToFileAsync({ html });
      const target = cacheFile(fileName);
      if (target.exists) target.delete();
      new File(uri).move(target);
      return target.uri;
    },
    async writeFile(fileName, content) {
      const file = cacheFile(fileName);
      if (file.exists) file.delete();
      file.create();
      file.write(content);
      return file.uri;
    },
    async share(uri, opts) {
      if (!(await Sharing.isAvailableAsync())) return 'unavailable';
      await Sharing.shareAsync(uri, { mimeType: opts.mimeType, dialogTitle: opts.title });
      return 'opened';
    },
    async mail(opts) {
      if (!(await MailComposer.isAvailableAsync())) return 'unavailable';
      await MailComposer.composeAsync({ subject: opts.subject, body: opts.body, attachments: [...opts.attachments] });
      return 'opened';
    },
    async remove(uri) {
      const file = new File(uri);
      if (file.exists) file.delete();
    },
  };
}
