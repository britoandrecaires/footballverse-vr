export function connectNearbyAction(camera, button, getDoorAction, getExhibitAction) {
  const label = button.querySelector('.navigation-action__label');
  const touchLabel = button.querySelector('.navigation-action__touch-label');
  const loading = button.querySelector('.navigation-action__loading');
  let selected = null;
  let secondaryTap = null;

  function updateAction() {
    const navigation = camera.components['museum-navigation'];
    const position = camera.object3D.position;
    const next = navigation && !navigation.locked
      ? getDoorAction(position) ?? getExhibitAction(navigation.spaceId, position)
      : null;
    const hideLoading = !next?.modelPending;
    if (loading.hidden !== hideLoading) loading.hidden = hideLoading;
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
  camera.addEventListener('exhibit-model-settled', updateAction);
  button.addEventListener('click', () => selected?.activate());

  // Browsers may suppress click for a second finger while another contact is held.
  button.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch' || event.isPrimary || secondaryTap || !selected) return;
    secondaryTap = { id: event.pointerId, action: selected.id, x: event.clientX, y: event.clientY };
  });
  button.addEventListener('pointermove', (event) => {
    if (event.pointerId === secondaryTap?.id && Math.hypot(event.clientX - secondaryTap.x, event.clientY - secondaryTap.y) > 12) {
      secondaryTap = null;
    }
  });
  button.addEventListener('pointerup', (event) => {
    if (event.pointerId !== secondaryTap?.id) return;
    const { action, x, y } = secondaryTap;
    secondaryTap = null;
    if (action === selected?.id && Math.hypot(event.clientX - x, event.clientY - y) <= 12 &&
        button.contains(document.elementFromPoint(event.clientX, event.clientY))) selected.activate();
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, (event) => {
      if (event.pointerId === secondaryTap?.id) secondaryTap = null;
    });
  }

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
