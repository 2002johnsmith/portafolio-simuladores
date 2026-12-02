function element(tag, className, label) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (label) node.textContent = label;
  return node;
}

function button(label, className = 'control') {
  const node = element('button', className, label);
  node.type = 'button';
  return node;
}

function mediaImage(src, label, lazy = true) {
  const image = element('img');
  image.src = src;
  image.alt = label;
  image.decoding = 'async';
  if (lazy) image.loading = 'lazy';
  return image;
}

function mediaFrame(item, expand) {
  const frame = element('div', 'media-frame');
  if (item.kind === 'youtube') {
    const watch = externalLink({ label: 'Abrir video en YouTube', url: `https://www.youtube.com/watch?v=${item.id}` });
    frame.classList.add('youtube-frame');
    if (location.protocol === 'file:') {
      frame.append(element('p', '', 'Abre el video en YouTube desde esta copia local.'), watch);
    } else {
      const player = element('iframe');
      player.title = item.label;
      player.src = `https://www.youtube-nocookie.com/embed/${item.id}?playsinline=1`;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.allow = 'encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      frame.append(player, watch);
    }
  } else if (item.kind === 'video') {
    const video = element('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.poster = item.poster;
    video.src = item.src;
    video.setAttribute('aria-label', item.label);
    frame.append(video);
  } else if (expand) {
    const zoom = button('', 'media-zoom');
    zoom.setAttribute('aria-label', `Ampliar: ${item.label}`);
    zoom.append(mediaImage(item.src, item.label, false));
    zoom.addEventListener('click', expand);
    frame.append(zoom);
  } else {
    frame.append(mediaImage(item.src, item.label, false));
  }
  return frame;
}

function renderGallery(container, items, start = 0, expand, showChoices = false) {
  let index = start;
  const current = element('div', 'media-current');
  const caption = element('p', 'media-caption');
  caption.setAttribute('aria-live', 'polite');
  const footer = element('div', 'media-footer');
  footer.append(caption);
  container.replaceChildren(current, footer);
  const choices = [];

  function show(next, direction = 0) {
    current.querySelector('video')?.pause();
    index = (next + items.length) % items.length;
    const item = items[index];
    const frame = mediaFrame(item, expand && (() => expand(index)));
    if (direction) frame.classList.add(direction > 0 ? 'enter-next' : 'enter-previous');
    current.replaceChildren(frame);
    caption.textContent = items.length > 1
      ? `${item.label} · ${index + 1}/${items.length}`
      : item.label;
    choices.forEach((choice, offset) => choice.setAttribute('aria-pressed', String(offset === index)));
  }

  if (items.length > 1) {
    const navigation = element('div', 'media-navigation');
    for (const [label, direction] of [['Anterior', -1], ['Siguiente', 1]]) {
      const step = button(label);
      step.addEventListener('click', () => show(index + direction, direction));
      navigation.append(step);
    }
    footer.append(navigation);
    container.onkeydown = (event) => {
      if (event.target.closest('video, iframe') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === 'ArrowLeft' ? -1 : 1;
      show(index + direction, direction);
    };
  } else {
    container.onkeydown = null;
  }
  if (showChoices) {
    const list = element('div', 'media-choices');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', 'Elegir ejercicio');
    items.forEach((item, offset) => {
      const choice = button(item.label);
      choice.addEventListener('click', () => show(offset, Math.sign(offset - index)));
      choices.push(choice);
      list.append(choice);
    });
    footer.before(list);
  }
  show(index);
}

const dialog = document.querySelector('#project-dialog');
const dialogTitle = document.querySelector('#dialog-title');
const dialogContent = document.querySelector('#dialog-content');
const closeDialog = document.querySelector('#close-dialog');
let dialogTrigger;

function showDialog(title, items, start, trigger, showChoices, project) {
  dialogTrigger = trigger;
  dialogTitle.textContent = title;
  dialog.classList.toggle('catalog-dialog', Boolean(project));
  if (project) dialog.dataset.project = project.id;
  else delete dialog.dataset.project;
  if (items.length) {
    renderGallery(dialogContent, items, start, undefined, showChoices);
  } else {
    const summary = element('div', 'dialog-project-summary');
    summary.append(element('p', 'eyebrow', project.context), ...projectFacts(project));
    const links = element('div', 'project-actions');
    links.append(...project.links.map(externalLink));
    summary.append(links);
    dialogContent.replaceChildren(summary);
    dialogContent.onkeydown = null;
  }
  dialog.showModal();
  closeDialog.focus();
}

closeDialog.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  dialogContent.querySelector('video')?.pause();
  dialogContent.replaceChildren();
  if (dialogTrigger?.isConnected) dialogTrigger.focus();
});

const groupList = document.querySelector('#air-groups');
const airViewer = document.querySelector('#air-viewer');
const groupButtons = airGroups.map(({ id, label }) => {
  const group = button(label);
  group.addEventListener('click', () => selectGroup(id));
  group.setAttribute('aria-controls', airViewer.id);
  groupList.append(group);
  return group;
});

function selectGroup(id) {
  const group = airGroups.find((entry) => entry.id === id);
  const { label, items } = group;
  airViewer.closest('.hangar').dataset.area = id;
  groupButtons.forEach((control, index) => {
    control.setAttribute('aria-pressed', String(airGroups[index] === group));
  });
  airViewer.querySelector('video')?.pause();

  const stage = element('div', 'hangar-stage');
  const info = element('div', 'hangar-info');
  info.setAttribute('aria-live', 'polite');
  stage.append(info);
  const selector = element('div', 'hangar-selector');
  selector.setAttribute('role', 'group');
  selector.setAttribute('aria-label', `Elegir en ${label.toLowerCase()}`);
  const options = items.map((item, index) => {
    const option = button('', 'hangar-option');
    const thumbnail = item.thumb ?? item.poster;
    if (thumbnail) option.append(mediaImage(thumbnail, ''));
    option.append(element('span', '', item.label));
    if (item.kind === 'video') option.append(element('small', '', '15 s'));
    option.addEventListener('click', () => showItem(index));
    selector.append(option);
    return option;
  });

  let selected = 0;
  function showItem(index) {
    stage.querySelector('video')?.pause();
    const item = items[index];
    const frame = mediaFrame(item, () => {
      showDialog(`AIR DOMAIN · ${label}`, items, index, document.activeElement);
    });
    frame.classList.add('hangar-arrival', index < selected ? 'enter-previous' : 'enter-next');
    stage.querySelector('.media-frame')?.remove();
    stage.prepend(frame);
    stage.dataset.selection = item.src.split('/').at(-1).split('.')[0];
    info.replaceChildren(element('h4', '', item.label));
    if (item.detail) info.append(element('p', 'muted', item.detail));
    if (item.specs) {
      const specs = element('dl', 'drone-specs');
      for (const [title, value] of item.specs) {
        const spec = element('div');
        spec.append(element('dt', '', title), element('dd', '', value));
        specs.append(spec);
      }
      info.append(specs);
    }
    options.forEach((option, offset) => option.setAttribute('aria-pressed', String(offset === index)));
    selected = index;
  }

  selector.addEventListener('keydown', (event) => {
    const current = options.indexOf(event.target);
    if (current === -1) return;
    let index;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': index = (current + 1) % items.length; break;
      case 'ArrowLeft':
      case 'ArrowUp': index = (current + items.length - 1) % items.length; break;
      case 'Home': index = 0; break;
      case 'End': index = items.length - 1; break;
      default: return;
    }
    event.preventDefault();
    showItem(index);
    options[index].focus();
  });
  airViewer.replaceChildren(stage, selector);
  showItem(0);
}

selectGroup('drones');
const coverButton = document.querySelector('#open-air-cover');
coverButton.addEventListener('click', () => showDialog('AIR DOMAIN', [airCover], 0, coverButton));

const opening = document.querySelector('.flight-intro');
const canMoveLight = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let lightFrame = 0;

opening.addEventListener('pointermove', (event) => {
  if (!canMoveLight.matches || event.pointerType !== 'mouse') return;
  cancelAnimationFrame(lightFrame);
  lightFrame = requestAnimationFrame(() => {
    const bounds = opening.getBoundingClientRect();
    opening.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
    opening.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
    opening.classList.add('light-active');
  });
});

opening.addEventListener('pointerleave', () => {
  cancelAnimationFrame(lightFrame);
  opening.classList.remove('light-active');
});

const activeSparks = new Set();

function showClickSpark(x, y) {
  if (activeSparks.size >= 8) activeSparks.values().next().value();
  const spark = element('span', 'click-spark');
  spark.setAttribute('aria-hidden', 'true');
  spark.style.setProperty('--click-x', `${x}px`);
  spark.style.setProperty('--click-y', `${y}px`);

  const hasPopover = typeof spark.showPopover === 'function';
  if (hasPopover) spark.setAttribute('popover', 'manual');
  const container = !hasPopover && dialog.open ? dialog : document.body;
  container.append(spark);
  if (hasPopover) spark.showPopover();

  const timer = setTimeout(remove, 600);
  function remove() {
    clearTimeout(timer);
    spark.remove();
    activeSparks.delete(remove);
  }
  activeSparks.add(remove);
  spark.addEventListener('animationend', remove, { once: true });
}

document.addEventListener('click', (event) => {
  const bounds = event.detail === 0 && event.target instanceof Element
    ? event.target.getBoundingClientRect()
    : null;
  const x = bounds ? bounds.left + bounds.width / 2 : event.clientX;
  const y = bounds ? bounds.top + bounds.height / 2 : event.clientY;
  requestAnimationFrame(() => showClickSpark(x, y));
}, { capture: true });

function externalLink({ label, url }) {
  const link = element('a', 'text-link', label);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function projectFacts(project) {
  const description = element('p', 'project-description', project.description);
  const facts = [description];
  if (project.role) facts.push(element('p', 'role', `Mi aporte · ${project.role}`));
  if (project.tools.length) {
    const tools = element('div', 'chips');
    tools.append(...project.tools.map((tool) => element('span', '', tool)));
    facts.push(tools);
  }
  return facts;
}

function projectCard(project) {
  const card = element('article', 'project-card');
  card.dataset.project = project.id;
  const body = element('div', 'project-body');
  const actions = element('div', 'project-actions');
  const preview = project.media[0];
  const hasEmbed = preview?.kind === 'youtube';
  const label = hasEmbed ? 'Ver video' : preview ? 'Ver galería' : 'Ver ficha';
  function openProject(event) {
    showDialog(project.title, project.media, 0, event.currentTarget, project.showMediaChoices, project);
  }
  if (preview) {
    const open = button('', 'project-cover');
    open.setAttribute('aria-label', `${hasEmbed ? 'Ver video de' : 'Abrir galería de'} ${project.title}`);
    if (hasEmbed) {
      open.classList.add('video-cover');
      const mark = element('span', 'play-mark', '▶');
      mark.setAttribute('aria-hidden', 'true');
      open.append(mark);
    } else {
      open.append(mediaImage(preview.poster ?? preview.src, preview.label));
    }
    open.append(element('span', 'project-cover-label', label));
    open.addEventListener('click', openProject);
    card.append(open);
  } else {
    card.classList.add('text-card');
    const glyph = element('span', 'project-glyph', project.id === 'ia-animals' ? '{ IA }' : '◇');
    glyph.setAttribute('aria-hidden', 'true');
    card.append(glyph);
  }
  const title = element('h3', '', project.title);
  title.id = project.id;
  card.setAttribute('aria-labelledby', title.id);
  body.append(element('p', 'eyebrow', project.context), title, ...projectFacts(project));
  const gallery = button(hasEmbed ? 'Abrir reproductor' : label);
  gallery.addEventListener('click', openProject);
  actions.append(gallery);
  actions.append(...project.links.map(externalLink));
  body.append(actions);
  card.append(body);
  return card;
}

const search = document.querySelector('#project-search');
const filters = [...document.querySelectorAll('[data-filter]')];
const grid = document.querySelector('#project-grid');
const count = document.querySelector('#project-count');
let category = 'todos';
const cardReveal = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('enter-card');
    cardReveal.unobserve(entry.target);
  }
}, { threshold: .16 });

function normalize(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

function renderProjects(animate = false) {
  const query = normalize(search.value.trim());
  const selected = projects.filter((project) => {
    const searchable = normalize([project.title, project.context, project.description, project.role, ...project.tools].join(' '));
    return (category === 'todos' || category === project.category) && searchable.includes(query);
  });
  count.textContent = selected.length === 1 ? '1 proyecto' : `${selected.length} proyectos`;
  grid.classList.toggle('project-grid-editorial', !query && category === 'todos');
  const cards = selected.map(projectCard);
  cardReveal.disconnect();
  grid.replaceChildren(...cards);
  if (animate) {
    cards.forEach((card, index) => {
      card.style.setProperty('--entry-delay', `${Math.min(index, 5) * 35}ms`);
      card.classList.add('enter-card');
    });
  } else if (!query) {
    cards.forEach((card) => cardReveal.observe(card));
  }
  if (!selected.length) grid.append(element('p', 'empty', 'No hay proyectos que coincidan con la búsqueda.'));
}

function selectCategory(next) {
  if (category === next) return;
  category = next;
  filters.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.filter === next)));
  renderProjects(true);
}

for (const filter of filters) {
  filter.addEventListener('click', () => selectCategory(filter.dataset.filter));
}
document.querySelector('[data-air-group]').addEventListener('click', (event) => {
  selectGroup(event.currentTarget.dataset.airGroup);
});
document.querySelectorAll('[data-project-category]').forEach((link) => {
  link.addEventListener('click', (event) => {
    search.value = '';
    const next = event.currentTarget.dataset.projectCategory;
    if (next === category) renderProjects();
    else selectCategory(next);
  });
});
search.addEventListener('input', () => renderProjects());
renderProjects();

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
nav.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

document.querySelector('#contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = encodeURIComponent(`Contacto desde el portafolio: ${data.get('name')}`);
  const body = encodeURIComponent(`${data.get('message')}\n\nDe: ${data.get('name')}\nCorreo: ${data.get('email')}`);
  window.location.href = `mailto:john.ayudante@tecsup.edu.pe?subject=${subject}&body=${body}`;
});
