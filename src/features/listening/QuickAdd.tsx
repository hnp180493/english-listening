// "Ghi nhanh": log minutes after the fact (today or yesterday).

import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { addListeningEntry, type ListeningEntry, type ListeningSource } from '../../core/listening';
import { localDay } from '../../core/stats';
import EntryFields from './EntryFields';
import { entryDay, entryTitle, readForm, type EntryForm, type FormErrors } from './listeningModel';
import { tl } from '../../i18n';

interface Props {
  defaultSource: ListeningSource;
  now: number;
  onSaved: (e: ListeningEntry) => void;
}

function blank(source: ListeningSource): EntryForm {
  return { minutes: '', source, title: '', url: '', understood: null, subtitles: null, day: '' };
}

export default function QuickAdd({ defaultSource, now, onSaved }: Props) {
  const today = localDay(now);
  const [form, setForm] = useState<EntryForm>(() => blank(defaultSource));
  const [errors, setErrors] = useState<FormErrors>({});
  const [saved, setSaved] = useState<string | null>(null);

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const { input, errors: errs } = readForm({ ...form, day: entryDay(form.day, localDay(Date.now())) });
    setErrors(errs);
    if (!input) return;
    const e = addListeningEntry(input);
    if (!e) {
      setErrors({ minutes: 'Chưa lưu được. Kiểm tra lại số phút.' });
      return;
    }
    setSaved(tl`Đã ghi ${entryTitle(e)}.`);
    setForm(blank(form.source));
    onSaved(e);
  };

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <EntryFields
        form={{ ...form, day: entryDay(form.day, today) }}
        onChange={(p) => {
          setSaved(null);
          setForm((f) => ({ ...f, ...p }));
        }}
        errors={errors}
        chips
        dayPicker={{ today }}
        collapseDetails
      />
      <div className="lis-actions">
        <button type="submit" className="btn btn-primary btn-lg lis-go">
          Lưu
        </button>
        {saved && (
          <span className="lis-saved" role="status">
            <Icon icon={Check} size={16} />
            {saved}
          </span>
        )}
      </div>
    </form>
  );
}
