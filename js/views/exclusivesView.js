import { escapeHtml } from '../api.js';
import { renderGameCard } from '../components/gameCard.js';

let selectedCategory = 'all';

const CATEGORIES = [
  { id: 'all', label: 'All Categories' },
  { id: 'xbox-exclusive', label: 'Xbox Exclusives' },
  { id: 'playstation-exclusive', label: 'PlayStation Exclusives' },
  { id: 'nintendo-exclusive', label: 'Nintendo Switch Exclusives' },
  { id: 'console-exclusive', label: 'Console Exclusives (+ PC)' },
  { id: 'timed-exclusive', label: 'Timed Exclusives' },
  { id: 'previously-exclusive', label: 'Previously Exclusive (Multiplatform)' }
];

export function renderExclusivesView(state) {
  const { games } = state.data;
  const visible =
    selectedCategory === 'all'
      ? games
      : games.filter((g) => g.exclusivity?.category === selectedCategory);

  return `
    <div class="page-hero">
      <h1>Exclusive Games Classification</h1>
      <p>
        Clearly distinguishes <strong>Permanent Single-Platform Exclusives</strong>, <strong>Console + PC Ecosystem Exclusives</strong>,
        <strong>Timed Exclusives</strong>, and <strong>Previously Exclusive Games</strong> now available across multiple platforms.
      </p>
    </div>

    <div class="cards-3col section-block">
      <div class="surface-card" style="padding:14px 16px;">
        <span class="badge badge-permanent" style="margin-bottom:6px;">Permanent</span>
        <div style="font-size:0.84rem;color:var(--text-secondary);">Locked to a single console family (e.g., Zelda: Tears of the Kingdom, Astro Bot) with no announced PC or rival console ports.</div>
      </div>
      <div class="surface-card" style="padding:14px 16px;">
        <span class="badge badge-timed" style="margin-bottom:6px;">Timed Exclusive</span>
        <div style="font-size:0.84rem;color:var(--text-secondary);">Exclusive to one console for a fixed window (e.g., 6–12 months) before expanding to PC or competing hardware.</div>
      </div>
      <div class="surface-card" style="padding:14px 16px;">
        <span class="badge badge-multiplatform" style="margin-bottom:6px;">Former Exclusive</span>
        <div style="font-size:0.84rem;color:var(--text-secondary);">Originally platform-exclusive, now officially released or porting to rival consoles or PC (e.g., Sea of Thieves, God of War Ragnarök).</div>
      </div>
    </div>

    <div class="chip-row" role="group" aria-label="Exclusivity category filters">
      ${CATEGORIES.map((c) => {
        const count = c.id === 'all' ? games.length : games.filter((g) => g.exclusivity?.category === c.id).length;
        return `
          <button class="chip ${selectedCategory === c.id ? 'active' : ''}" type="button" data-excl-cat="${escapeHtml(c.id)}">
            ${escapeHtml(c.label)} (${count})
          </button>`;
      }).join('')}
    </div>

    <div class="games-grid">
      ${visible.map((g) => renderGameCard(g, state)).join('')}
    </div>
  `;
}

export function bindExclusivesEvents(root, rerender) {
  root.querySelectorAll('[data-excl-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCategory = btn.dataset.exclCat;
      rerender();
    });
  });
}
