import { mount } from './mount.js';
import { initEntry } from './chiraag.js';
import { initGarden } from './garden.js';
import { initStory } from './story.js';

function start(config, context) {
  const entry = initEntry(context);
  const garden = context.card ? null : initGarden(context);
  const story = context.card ? null : initStory(config, context, entry);
  return {
    entry,
    sync: () => story?.sync(),
    destroy() {
      story?.destroy();
      garden?.();
      entry.destroy();
    }
  };
}

try {
  mount(start);
} catch (error) {
  console.error('Unable to render Chiraag', error);
  window.failChiraag();
}
