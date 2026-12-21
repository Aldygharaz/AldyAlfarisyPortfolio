'use client';

import { Icon } from './Icon';
import { WORK_ICON } from '@/content/icons';

/** Nama karya dengan ikonnya, lalu labelnya: working demo (putar) atau design prototype (pensil). */
export function WorkTag({ slug, name, kind, demo }: { slug: string; name: string; kind: string; demo?: boolean }) {
  return (
    <p className="work-tag">
      <b><Icon name={WORK_ICON[slug]} />{name}</b>
      <span><Icon name={demo ? 'play' : 'pencil-ruler'} />{kind}</span>
    </p>
  );
}
