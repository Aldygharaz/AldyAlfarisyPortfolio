'use client';

import { Icon } from './Icon';
import { WORK_ICON } from '@/content/icons';

/** Nama karya dengan ikonnya, lalu labelnya: working demo (putar) atau design prototype (pensil). Di galeri labelnya cukup sekali, di kalimat pembukanya. */
export function WorkTag({ slug, name, kind, demo }: { slug: string; name: string; kind?: string; demo?: boolean }) {
  'use no memo'; // isinya tidak pernah berubah, jadi kode memo hanya memperbesar berkas halaman
  return (
    <p className="work-tag">
      <b><Icon name={WORK_ICON[slug]} />{name}</b>
      {kind && <span><Icon name={demo ? 'play' : 'pencil-ruler'} />{kind}</span>}
    </p>
  );
}
