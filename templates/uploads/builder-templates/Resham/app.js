import { mount } from './mount.js';
import { initEntry } from './opening.js';
import { initChapters } from './story.js';

function start(config, context) {
  const entry = initEntry(context);
  const story = context.card ? null : initChapters(config, context, entry);
  return {
    entry,
    sync: () => story?.sync(),
    destroy() {
      story?.destroy();
      entry.destroy();
    }
  };
}

try {
  mount(start);
} catch (error) {
  console.error('Unable to render Resham', error);
  window.failResham();
}
