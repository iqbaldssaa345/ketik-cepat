import React, { useMemo, useState } from 'react';
import {
  Block,
  Chip,
  Link,
  List,
  ListItem,
  Navbar,
  Page,
  Popup,
  Searchbar
} from 'konsta/react';
import type { ReadingTopic } from '../data/topics';

interface TopicsPopupProps {
  opened: boolean;
  topics: ReadingTopic[];
  categories: string[];
  onClose: () => void;
  onSelectTopic: (topic: ReadingTopic) => void;
}

export function TopicsPopup({
  opened,
  topics,
  categories,
  onClose,
  onSelectTopic
}: TopicsPopupProps) {
  const [catFilter, setCatFilter] = useState('Semua');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topics.filter((t) => {
      const catOk = catFilter === 'Semua' || t.category === catFilter;
      const qOk = !q || t.title.toLowerCase().includes(q) || t.text.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [catFilter, query, topics]);

  return (
    <Popup
      opened={opened}
      onBackdropClick={onClose}
      className="md:max-h-[88dvh] md:max-w-[92vw]"
    >
      <Page>
        <Navbar
          title="Pustaka Bacaan"
          subtitle={`${topics.length} Topik`}
          right={
            <Link component="button" onClick={onClose}>
              Tutup
            </Link>
          }
          subnavbar={
            <Searchbar
              placeholder="Cari bacaan (Nusantara, KRL, Wisata, Teknologi...)"
              value={query}
              onInput={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
              onClear={() => setQuery('')}
              disableButton
              disableButtonLabel="Batal"
            />
          }
        />

        <Block className="!my-2">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => {
              const active = catFilter === cat;
              return (
                <Chip
                  key={cat}
                  outline={!active}
                  onClick={() => setCatFilter(cat)}
                  className="cursor-pointer whitespace-nowrap shrink-0"
                  colors={
                    active
                      ? { fillBgIos: 'bg-primary', fillTextIos: 'text-[var(--kk-on-accent)]' }
                      : undefined
                  }
                >
                  {cat}
                </Chip>
              );
            })}
          </div>
        </Block>

        <List strongIos insetIos outlineIos>
          {filtered.slice(0, 60).map((topic) => (
            <ListItem
              key={topic.id}
              link
              chevronIos
              header={topic.category}
              title={topic.title}
              text={topic.text}
              onClick={() => onSelectTopic(topic)}
            />
          ))}
        </List>
        <div className="h-6" />
      </Page>
    </Popup>
  );
}
