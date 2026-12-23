/** Read full review / Show less on review cards when copy exceeds the clamp. */
export function initReviewExpand() {
  const cards = document.querySelectorAll<HTMLElement>('[data-review-card]');

  cards.forEach((card) => {
    const text = card.querySelector<HTMLElement>('[data-review-text]');
    const body = card.querySelector<HTMLElement>('.reviews-item__body');
    const toggle = card.querySelector<HTMLButtonElement>('[data-review-toggle]');
    if (!text || !body || !toggle) return;

    const sync = () => {
      const clamped = text.dataset.clamped !== 'false';
      const overflow = body.scrollHeight > body.clientHeight + 2;
      if (clamped && overflow) {
        toggle.hidden = false;
        toggle.textContent = 'Read full review';
      } else if (!clamped) {
        toggle.hidden = false;
        toggle.textContent = 'Show less';
      } else {
        toggle.hidden = true;
      }
    };

    text.dataset.clamped = 'true';
    toggle.addEventListener('click', () => {
      const nextClamped = text.dataset.clamped === 'false' ? 'true' : 'false';
      text.dataset.clamped = nextClamped;
      sync();
    });

    requestAnimationFrame(sync);
    window.addEventListener('resize', sync, { passive: true });
  });
}