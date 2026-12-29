export function connectNearbyAction(camera, button, getDoorAction, getExhibitAction) {
  const label = button.querySelector('.navigation-action__label');
  const touchLabel = button.querySelector('.navigation-action__touch-label');
  let selected = null;

  function updateAction() {
    const navigation = camera.components['museum-navigation'];
    const position = camera.object3D.position;
    const next = navigation && !navigation.locked
      ? getDoorAction(position) ?? getExhibitAction(navigation.spaceId, position)
      : null;
    if (next?.id === selected?.id) return;

    selected?.setHighlighted?.(false);
    selected = next;
    button.hidden = !selected;
    if (!selected) return;

    button.dataset.kind = selected.kind;
    label.textContent = selected.label;
    label.lang = selected.kind === 'exhibit' ? 'en' : 'pt-PT';
    touchLabel.textContent = selected.touchLabel ?? '';
    selected.setHighlighted?.(true);
  }

  camera.addEventListener('visitor-moved', updateAction);
  camera.addEventListener('visitor-controls-changed', updateAction);
  button.addEventListener('click', () => selected?.activate());
  button.addEventListener('keydown', (event) => {
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'].includes(event.code)) {
      // WASD in A-Frame expects focus on the page body.
      button.blur();
    }
  });
  window.addEventListener('keydown', (event) => {
    if (!selected || event.code !== 'KeyE' || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    selected.activate();
  });
}
