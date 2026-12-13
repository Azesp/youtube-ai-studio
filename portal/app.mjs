import {addChannel} from './registry.mjs';
let channels = [];
for (const name of ['MindVerse','WonderTots']) channels = addChannel(channels,name,crypto.randomUUID());
const list = document.querySelector('#channels');
const status = document.querySelector('#status');
function render() {
  list.replaceChildren();
  for (const channel of channels) {
    const item = document.createElement('li');
    item.textContent = channel.name + ' — Not connected ';
    const button = document.createElement('button');
    button.textContent = 'Connect (unavailable in preview)';
    button.disabled = true;
    item.append(button);
    list.append(item);
  }
}
document.querySelector('#add').addEventListener('submit', event => {
  event.preventDefault();
  try {
    channels = addChannel(channels,new FormData(event.currentTarget).get('name'),crypto.randomUUID());
    event.currentTarget.reset();
    status.textContent = 'Preview channel added; not saved.';
    render();
  } catch (error) { status.textContent = error.message; }
});
render();
