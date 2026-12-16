import {initReply} from './reply.js?v=2';

export function initGuest(context) {
  const form = document.getElementById('reply-form');
  if (!form) return;
  const destroy = initReply(context);
  form.hidden = false;
  return destroy;
}
