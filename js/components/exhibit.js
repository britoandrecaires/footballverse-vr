const exhibitReach = 1.65;

export function connectExhibits(camera, dialog, exhibits) {
  const title = dialog.querySelector('#exhibit-title');
  const organization = dialog.querySelector('#exhibit-organization');
  const description = dialog.querySelector('#exhibit-description');
  const player = dialog.querySelector('#exhibit-player');
  const career = dialog.querySelector('#exhibit-career');
  const achievements = dialog.querySelector('#exhibit-achievements');
  const fact = dialog.querySelector('#exhibit-fact');
  const note = dialog.querySelector('.exhibit-details__note');
  const defaultNote = note.textContent;
  const sources = dialog.querySelector('#exhibit-sources');
  const credits = dialog.querySelector('.exhibit-details__credits');
  const body = dialog.querySelector('.exhibit-details__body');

  function openExhibit({ data }) {
    const navigation = camera.components['museum-navigation'];
    if (navigation.locked || dialog.open) return;

    title.textContent = data.fullName ?? data.name;
    organization.textContent = data.category ?? data.nationality ?? data.organization ?? `${data.competition} · ${data.year}`;
    description.textContent = data.description;
    player.textContent = data.player ?? '';
    player.parentElement.hidden = !data.player;
    career.textContent = data.career ?? '';
    career.parentElement.hidden = !data.career;
    achievements.replaceChildren(...(data.achievements ?? []).map((achievement) => {
      const item = document.createElement('li');
      item.textContent = achievement;
      return item;
    }));
    achievements.parentElement.hidden = achievements.children.length === 0;
    fact.textContent = data.fact;
    note.textContent = data.note ?? defaultNote;
    sources.replaceChildren(...(data.sources ?? [{ label: 'Fonte oficial', url: data.source }]).map(({ label, url }) => {
      const link = document.createElement('a');
      link.textContent = label;
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return link;
    }));
    credits.open = false;
    dialog.showModal();
    body.scrollTop = 0;
    navigation.setLocked(true);
  }

  dialog.addEventListener('close', () => {
    camera.components['museum-navigation'].setLocked(false);
  });

  return function getExhibitAction(spaceId, position) {
    let nearest;
    let bestDistance = Infinity;
    for (const exhibit of exhibits) {
      if (exhibit.spaceId !== spaceId) continue;
      const distance = Math.hypot(position.x - exhibit.x, position.z - exhibit.z);
      if (distance > bestDistance || distance > (exhibit.reach ?? exhibitReach)) continue;
      nearest = exhibit;
      bestDistance = distance;
    }
    if (!nearest) return null;

    return {
      id: `exhibit-${nearest.id ?? nearest.data.id}`,
      kind: 'exhibit',
      label: 'Press E to explore',
      touchLabel: nearest.touchLabel ?? 'Explorar peça',
      modelPending: nearest.modelPending,
      setHighlighted: nearest.setHighlighted,
      activate: () => openExhibit(nearest),
    };
  };
}
