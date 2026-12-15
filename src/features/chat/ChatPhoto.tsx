// A photo in a reply of "Nhắn tin" (docs/chat.md §11): the picture when this browser has it, "sending a photo…" while
// it is made, why it failed with "Thử lại", or where it is (the picture stays on the browser that made it).

import { useEffect, useState, useSyncExternalStore } from 'react';
import { ImageOff, RotateCcw } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { loadPhoto, photoState, photosVersion, subscribePhotos } from '../../core/chat/photos';
import { deviceId } from '../../core/history';
import type { ChatMsg } from '../../core/chat/types';
import { tl } from '../../i18n';
import { takePhoto } from './takePhoto';

export default function ChatPhoto({ msg, who, name }: { msg: ChatMsg; who: string; name: string }) {
  const v = useSyncExternalStore(subscribePhotos, photosVersion);
  const state = photoState(msg.id);
  const [url, setUrl] = useState<string | null>(null);
  const [looked, setLooked] = useState(false);
  useEffect(() => {
    let gone = false;
    let made: string | null = null;
    void loadPhoto(msg.id).then((blob) => {
      if (gone) return;
      if (blob) setUrl((made = URL.createObjectURL(blob)));
      setLooked(true);
    });
    return () => {
      gone = true;
      if (made) URL.revokeObjectURL(made);
    };
  }, [msg.id, v]);
  if (!msg.photo) return null;
  if (url) {
    return (
      <a className="chat-photo" href={url} target="_blank" rel="noreferrer" title={msg.photo.desc}>
        <img src={url} alt={msg.photo.desc} />
      </a>
    );
  }
  if (state?.kind === 'making') {
    return (
      <p className="chat-photo-note is-making" role="status">
        {tl`${name} đang gửi ảnh…`}
      </p>
    );
  }
  if (!looked) return null;
  const retry = (
    <button type="button" className="btn btn-ghost btn-sm" onClick={() => void takePhoto(msg.id, who, name, msg.photo!.desc)}>
      <Icon icon={RotateCcw} size={14} />
      Thử lại
    </button>
  );
  if (state?.kind === 'failed') {
    return (
      <p className="chat-photo-note" role="status">
        <Icon icon={ImageOff} size={15} />
        <span>{state.message}</span>
        {retry}
      </p>
    );
  }
  const here = msg.photo.dev === deviceId();
  return (
    <p className="chat-photo-note">
      <Icon icon={ImageOff} size={15} />
      <span>{here ? 'Ảnh không còn trên máy này.' : 'Ảnh nằm ở máy đã nhận nó.'}</span>
      {here && retry}
    </p>
  );
}
