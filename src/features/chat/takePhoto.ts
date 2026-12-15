// A person's photo in "Nhắn tin" (docs/chat.md §11): after a reply that came with one (ChatMsg.photo), ONE picture
// request to whichever configured provider makes pictures (core/ai aiImage: Gemini, OpenAI, OpenRouter; Claude and
// local servers make none), from the person's drawn portrait so the face and the drawing style stay theirs. Only ever
// after the learner's own message (or their "Thử lại"): never on a timer, never twice for one ask.

import { aiImage, canMakeImages, isAiError } from '../../core/ai';
import { countPhoto, photosLeftToday, savePhoto, setPhotoState } from '../../core/chat/photos';
import { tr } from '../../i18n';
import { PORTRAIT_SHEETS } from '../town/portraitFiles';
import { sheetCell } from '../town/portraitSheet';

/** Photos are offered now: some provider makes pictures and today's are not used up on this browser. */
export function chatPhotosOn(now: number): boolean {
  return canMakeImages() && photosLeftToday(now) > 0;
}

/** The person's portrait (facing the viewer when drawn so), as base64 for the image request; null without one. */
async function portraitRef(who: string): Promise<{ data: string; mime: string } | null> {
  const cell = sheetCell(who, 'happy', PORTRAIT_SHEETS, 'everyday', 'front');
  if (!cell) return null;
  try {
    const res = await fetch(cell.src);
    if (!res.ok) return null;
    const blob = await res.blob();
    const data = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).replace(/^data:[^,]*,/, ''));
      r.onerror = () => reject(r.error);
      r.readAsDataURL(blob);
    });
    return { data, mime: blob.type || 'image/webp' };
  } catch {
    return null;
  }
}

/** What the picture model is asked for: this character, their drawing style, the scene the reply described. */
export function photoPrompt(name: string, desc: string, withRef: boolean): string {
  return [
    withRef
      ? `A casual phone selfie of ${name}, the character in the reference picture (a sheet of the same character's faces): the same face, hair, eye colour, skin and art style exactly. Draw ONE picture, not a grid.`
      : `A casual phone selfie of ${name}, a friendly young adult character.`,
    'Style: a soft, modern anime visual-novel illustration with clean lines and warm colours (not a real photo, not 3D).',
    `The picture: ${desc}.`,
    'Square, natural light, framed as a selfie or a snapshot sent in a text. No text, no captions, no watermark, no phone interface. Only this character unless the description names someone else. Fully clothed, wholesome, PG.',
  ].join(' ');
}

/** Makes and keeps the photo of a message (its state shows in the thread meanwhile). One request. */
export async function takePhoto(msgId: string, who: string, name: string, desc: string, now: number = Date.now()): Promise<void> {
  if (photosLeftToday(now) <= 0) {
    setPhotoState(msgId, { kind: 'failed', message: tr('Hôm nay đã hết lượt ảnh trên máy này.') });
    return;
  }
  setPhotoState(msgId, { kind: 'making' });
  countPhoto(now);
  try {
    const ref = await portraitRef(who);
    const res = await aiImage({ prompt: photoPrompt(name, desc, !!ref), refs: ref ? [ref] : [] });
    await savePhoto(msgId, res.image, Date.now());
    setPhotoState(msgId, { kind: 'ready' });
  } catch (e) {
    setPhotoState(msgId, { kind: 'failed', message: isAiError(e) ? e.message : tr('Ảnh không gửi được.') });
  }
}
