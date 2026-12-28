import './style.css';
import './menu.css';
import './menu-polish.css';
import './redesign.css';
import { menu } from './menu.js';
import { enrichDish } from './dish-details.js';
import photoCatalog from './photo-catalog.json';
// Public images must include the repository prefix on GitHub Pages.
const photoUrl = path => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
const tabs = document.querySelector('.menu-tabs');
const panel = document.querySelector('#menu-panel');
panel.hidden = true;
const categorySubjects = ['Breakfast platter', 'Thali', 'Paneer makhani', 'Masala chai', 'Black Forest gateau'];
const gallerySubjects = ['Avial', 'Masala dosa', 'Kulfi'];
const categoryDescriptions = ['Crisp dosas, soft idlis & morning favourites', 'A comforting meal, your way', 'Good food. Better company.', 'Freshly brewed & freshly squeezed', 'A little sweetness to finish'];
tabs.setAttribute('aria-label', 'Meal sections');
const details = document.createElement('dialog');
details.className = 'dish-dialog';
details.setAttribute('aria-labelledby', 'dish-detail-title');
details.innerHTML = '<div class="dialog-head"><div><span class="eyebrow">KNOW YOUR DISH</span><h2 id="dish-detail-title"></h2></div><button class="close-dialog" aria-label="Close dish details">×</button></div><div class="dish-detail-content"></div>';
document.body.append(details);
function showDetails(dish) {
  if (!dish.photo) dish = enrichDish(dish);
  details.querySelector('h2').textContent = dish.name;
  const content = details.querySelector('.dish-detail-content');
  content.replaceChildren();
  const rows = [
    ['Serving size', dish.serving || 'Not yet confirmed'],
    ['Estimated calories', `${dish.calories} kcal per serving`],
    ['Typical ingredients', dish.ingredients.join(', ')],
    ['Nutrition', dish.nutrition || 'Nutrition information will be added once the recipe and portion size are confirmed.']
  ];
  rows.forEach(([label, value]) => { const row = document.createElement('div'); row.className = 'nutrition-row'; const heading = document.createElement('h3'); heading.textContent = label; const p = document.createElement('p'); p.textContent = value; row.append(heading, p); content.append(row); });
  const credit = document.createElement('p'); credit.className = 'photo-credit';
  credit.append(document.createTextNode(`${dish.photoCaption} Photo by ${dish.photoAuthor || 'Wikimedia contributor'} · ${dish.photoLicense || 'See source license'}. Cropped to fit the card. `));
  const source = document.createElement('a'); source.href=dish.photoSource;source.target='_blank';source.rel='noopener noreferrer';source.textContent='Photo source & license';credit.append(source);content.append(credit);
  details.showModal();
}
const filters = document.createElement('div');
filters.className = 'menu-subfilters';
filters.setAttribute('role', 'group');
filters.setAttribute('aria-label', 'Dish categories');
const summary = document.createElement('p');
summary.className = 'menu-results';
summary.setAttribute('aria-live', 'polite');
panel.prepend(filters, summary);
const panelHeader=document.createElement('div');panelHeader.className='menu-panel-header';
const panelTitle=document.createElement('h3');
const closeMenu=document.createElement('button');closeMenu.className='close-menu';closeMenu.textContent='Close menu ×';
panelHeader.append(panelTitle,closeMenu);panel.prepend(panelHeader);
let active = -1;
closeMenu.onclick=()=>{panel.hidden=true;tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected','false'));tabs.querySelectorAll('button')[active]?.focus();};
function selectGroup(index) {
  const group = menu[active].groups[index];
  filters.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  summary.textContent = `${menu[active].name} / ${group.name} · ${group.dishes.length} dishes`;
  const grid = document.querySelector('.menu-grid');
  grid.replaceChildren();
  group.dishes.forEach(dish => {
    dish = enrichDish(dish);
    const card = document.createElement('article'); card.className = 'dish-card menu-item';
    if (dish.photo) { const frame=document.createElement('div');frame.className='dish-photo-frame';const img = document.createElement('img'); img.className = 'menu-dish-photo'; img.src = photoUrl(dish.photo); img.alt = dish.photoCaption; img.loading = 'lazy'; img.decoding='async';img.width=640;img.height=480;frame.append(img);const badge=document.createElement('span');badge.className='photo-veg-badge';badge.textContent='● VEG';frame.append(badge);card.append(frame); }
    const copy = document.createElement('div'); copy.className = 'dish-copy';
    const title = document.createElement('h3'); title.textContent = dish.name;
    const estimate = document.createElement('p'); estimate.className='dish-estimate';estimate.textContent=`Est. ${dish.calories} kcal · ${dish.serving}`;
    const photoNote = document.createElement('p');photoNote.className='dish-photo-note';photoNote.textContent=`${dish.photoSubject} photo · preparation may vary`;
    const button = document.createElement('button'); button.className = 'dish-info'; button.textContent = 'Ingredients & nutrition ↗'; button.setAttribute('aria-label', `Ingredients and nutrition for ${dish.name}`); button.onclick = () => showDetails(dish);
    copy.append(title, estimate, button, photoNote); card.append(copy);
    card.addEventListener('contextmenu', event => {event.preventDefault();showDetails(dish);});
    grid.append(card);
  });
}
function selectCategory(index, focus = false) {
  active = index;
  panelTitle.textContent = menu[index].name;
  panel.hidden = false;
  tabs.querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-selected', String(i === index)); b.tabIndex = i === index ? 0 : -1; if (focus && i === index) b.focus(); });
  panel.setAttribute('aria-labelledby', `category-${index}`);
  filters.replaceChildren();
  menu[index].groups.forEach((g, i) => { const b = document.createElement('button'); b.textContent = `${g.name} (${g.dishes.length})`; b.onclick = () => selectGroup(i); filters.append(b); });
  selectGroup(0);
}
menu.forEach((category, index) => {
  const b = document.createElement('button'); b.id = `category-${index}`; b.textContent = category.name; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'menu-panel');
  b.setAttribute('aria-selected', 'false');
  b.tabIndex = index === 0 ? 0 : -1;
  if (index < 5) {
    const label = index === 0 ? 'Breakfast' : category.name;
    const photograph = photoCatalog[categorySubjects[index]] || photoCatalog[index === 0 ? 'Masala dosa' : 'Thali'];
    b.className = 'meal-photo-card';
    if(index > 2) b.classList.add('secondary-meal-card');
    b.innerHTML = `<img src="${photoUrl(photograph.photo)}" alt="${photograph.photoSubject}" loading="lazy"><span class="meal-card-number" aria-hidden="true">0${index+1}</span><span class="meal-card-label">${category.name}</span><span class="meal-card-description">${categoryDescriptions[index]}</span><span class="meal-card-prompt">Click for ${label.toLowerCase()} menu ↗</span>`;
  } else { b.className = 'extra-category'; }
  b.onclick = () => selectCategory(index);
  b.onkeydown = event => {
    const next = {ArrowRight:(index+1)%menu.length, ArrowLeft:(index+menu.length-1)%menu.length, Home:0, End:menu.length-1}[event.key];
    if(next !== undefined) {
      event.preventDefault();
      tabs.querySelectorAll('button').forEach((button, i) => {button.tabIndex = i === next ? 0 : -1;});
      tabs.querySelectorAll('button')[next].focus();
    }
  };
  tabs.append(b);
});
const toggle = document.querySelector('.mobile-toggle');
const navigation = document.querySelector('#navigation');
function closeNavigation(){toggle.setAttribute('aria-expanded','false');navigation.classList.remove('open');toggle.textContent='☰';}
toggle.onclick = () => { const open = toggle.getAttribute('aria-expanded') !== 'true'; toggle.setAttribute('aria-expanded', String(open)); navigation.classList.toggle('open', open); toggle.textContent = open ? '×' : '☰'; };
navigation.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNavigation));
document.addEventListener('keydown', e => {if(e.key === 'Escape') closeNavigation();});
const menuDialog = document.querySelector('.menu-dialog');
const search = document.querySelector('#menu-search');
search.placeholder = 'Try dosa, paneer, falooda…';
function renderFullMenu(query = '') {
  const term = query.toLowerCase().trim();
  const content = menu.map(c => {
    const groups = c.groups.map(g => {
      const dishes = g.dishes.filter(d => `${c.name} ${g.name} ${d.name}`.toLowerCase().includes(term));
      return dishes.length ? `<section class="full-subcategory"><h4>${g.name}</h4><ul>${dishes.map(d => { const info=enrichDish(d); return `<li><button class="full-dish" data-dish="${d.name}"><img src="${photoUrl(info.photo)}" alt="${info.photoSubject}; preparation may vary" loading="lazy" width="72" height="72"><span>${d.name}<small>Ingredients & estimated calories ↗</small></span></button></li>`; }).join('')}</ul></section>` : '';
    }).join('');
    return groups ? `<section class="full-category"><h3>${c.name}</h3>${groups}</section>` : '';
  }).join('');
  document.querySelector('#full-menu-content').innerHTML = content || '<p role="status">No dishes found. Try a different name or cuisine.</p>';
  document.querySelectorAll('.full-dish').forEach(button=>{button.onclick=()=>showDetails({name:button.dataset.dish});button.oncontextmenu=event=>{event.preventDefault();showDetails({name:button.dataset.dish});};});
}
document.querySelector('.full-menu').onclick = () => {search.value='';renderFullMenu();menuDialog.showModal();};
search.oninput = () => renderFullMenu(search.value);
const menuHelp = document.createElement('p');menuHelp.className='menu-note';menuHelp.textContent='Right-click a dish, or tap Ingredients & nutrition, for estimated calories and typical ingredients. Public photographs show the dish or its family; preparation may vary.';panel.insertBefore(menuHelp,filters);
const creditsDialog=document.createElement('dialog');creditsDialog.className='credits-dialog';creditsDialog.setAttribute('aria-label','Menu photo credits');creditsDialog.innerHTML='<div class="dialog-head"><h2>Photo credits</h2><button class="close-dialog" aria-label="Close photo credits">×</button></div><p>Public photographs, resized and cropped to fit. Preparation may vary from our menu.</p>';
const usedPhotos=new Map();
menu.forEach(c=>c.groups.forEach(g=>g.dishes.forEach(d=>{const p=enrichDish(d);usedPhotos.set(p.photo,p);})));[...categorySubjects,...gallerySubjects].forEach(key=>{const p=photoCatalog[key];if(p)usedPhotos.set(p.photo,p);});
usedPhotos.forEach(p=>{const paragraph=document.createElement('p');paragraph.className='photo-credit';const link=document.createElement('a');link.href=p.photoSource;link.target='_blank';link.rel='noopener noreferrer';link.textContent=p.photoSubject;paragraph.append(link,document.createTextNode(` — ${p.photoAuthor} · ${p.photoLicense}. `));if(p.photoLicenseUrl){const license=document.createElement('a');license.href=p.photoLicenseUrl;license.textContent='License';license.target='_blank';license.rel='noopener noreferrer';paragraph.append(license);}creditsDialog.append(paragraph);});
document.body.append(creditsDialog);const creditsButton=document.createElement('button');creditsButton.className='text-link photo-credits-button';creditsButton.textContent='Photo credits';creditsButton.onclick=()=>creditsDialog.showModal();document.querySelector('.menu-bottom').append(creditsButton);
document.querySelector('.flavour-strip span:nth-of-type(3)').textContent = 'Chinese favourites';
document.querySelectorAll('.gallery-item').forEach((gallery,index)=>{
  const photograph=photoCatalog[gallerySubjects[index]];
  gallery.setAttribute('aria-label',`Enlarge photo of ${photograph.photoSubject}`);
  gallery.querySelector('img').src=photoUrl(photograph.photo);
  gallery.querySelector('img').alt=photograph.photoSubject;
  gallery.querySelector('span').innerHTML=`${['Tradition on a plate','Crisp, golden comfort','A sweet little finish'][index]} <b>↗</b>`;
});
const photoDialog = document.querySelector('.photo-dialog');
document.querySelectorAll('.gallery-item').forEach(b => b.onclick = () => { const source = b.querySelector('img'); const target = photoDialog.querySelector('img'); target.src=source.src; target.alt=source.alt; photoDialog.querySelector('p').textContent='Illustrative food photography · New Sri Balaji Bhavan';photoDialog.showModal(); });
document.querySelectorAll('dialog').forEach(d => {d.querySelector('.close-dialog').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});});
document.querySelector('#year').textContent = new Date().getFullYear();
