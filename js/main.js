// =========================================
// РОСУ — скрипты сайта
// =========================================


// ---------- Тень у шапки при прокрутке ----------

const header = document.getElementById('header');

window.addEventListener('scroll', function () {
    if (window.scrollY > 8) {
        header.classList.add('header--scrolled');
    } else {
        header.classList.remove('header--scrolled');
    }
});


// ---------- Бургер-меню ----------

const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');

function setMobileMenu(open) {
    document.querySelectorAll('main, footer').forEach(el => el.inert = open);
    mobileMenu.classList.toggle('mobile-menu--open', open);
    burger.classList.toggle('burger--open', open);
    burger.setAttribute('aria-expanded', String(open));
}

burger.addEventListener('click', function () {
    setMobileMenu(burger.getAttribute('aria-expanded') !== 'true');
});

mobileMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
        setMobileMenu(false);
    });
});

document.addEventListener('click', function (event) {
    if (!header.contains(event.target)) {
        setMobileMenu(false);
    }
});

window.matchMedia('(min-width: 1001px)').addEventListener('change', function (event) {
    if (event.matches) {
        setMobileMenu(false);
    }
});


// ---------- Вкладки меню ----------

const tabs = document.querySelectorAll('.menu__tab');
const panels = document.querySelectorAll('.menu__panel');
const picker = document.getElementById('menuCategory');

function showCategory(id) {
    tabs.forEach(function (tab) {
        const active = tab.dataset.tab === id;
        tab.classList.toggle('menu__tab--active', active);
        tab.setAttribute('aria-pressed', String(active));
    });
    panels.forEach(function (panel) {
        panel.classList.toggle('menu__panel--active', panel.id === id);
    });
    picker.value = id;
}

tabs.forEach(function (tab) {
    const option = new Option(tab.textContent, tab.dataset.tab, false, tab.getAttribute('aria-pressed') === 'true');
    picker.add(option);
    tab.addEventListener('click', function () {
        goToCategory(tab.dataset.tab);
    });
});

picker.addEventListener('change', function () {
    goToCategory(picker.value);
});


// ---------- Копирование номера ----------

const copyButton = document.getElementById('copyPhone');
const copyMessage = document.getElementById('copyMessage');
const phone = '+7 (963) 050-00-50';

copyButton.addEventListener('click', async () => {
    let copied = false;
    try {
        await navigator.clipboard.writeText(phone);
        copied = true;
    } catch {
        // Некоторые браузеры ограничивают Clipboard API при открытии с диска.
        const field = document.createElement('textarea');
        field.value = phone;
        field.readOnly = true;
        field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.append(field);
        field.select();
        try { copied = document.execCommand('copy'); } catch { copied = false; }
        field.remove();
        copyButton.focus({preventScroll:true});
    }
    copyMessage.textContent = copied ? 'Номер скопирован.' : 'Скопируйте номер вручную: ' + phone;
});

// ---------- Выбор мяса для хинкала ----------

const khinkalPhotos = {
    avarskiy: {
        label: "Аварский хинкал",
        defaultMeat: "baranina",
        photos: {
            govyadina: "img/menu/avarskiy-govyadina.jpg",
            baranina: "img/menu/avarskiy-baranina.jpg",
            kurica: "img/menu/avarskiy-kurica.jpg",
            myaso: "img/menu/avarskiy-myaso.jpg",
            kolbasa: "img/menu/avarskiy-kolbasa.jpg",
        },
    },
    darginskiy: {
        label: "Даргинский хинкал",
        defaultMeat: "myaso",
        photos: {
            govyadina: "img/menu/darginskiy-govyadina.jpg",
            baranina: "img/menu/darginskiy-baranina.jpg",
            kurica: "img/menu/darginskiy-kurica.jpg",
            myaso: "img/menu/darginskiy-myaso.jpg",
            kolbasa: "img/menu/darginskiy-kolbasa.jpg",
        },
    },
    lakskiy: {
        label: "Лакский хинкал",
        defaultMeat: "baranina",
        photos: {
            govyadina: "img/menu/lakskiy-govyadina.jpg",
            baranina: "img/menu/lakskiy-baranina.jpg",
            kurica: "img/menu/lakskiy-kurica.jpg",
            myaso: "img/menu/lakskiy-myaso.jpg",
            kolbasa: "img/menu/lakskiy-kolbasa.jpg",
        },
    },
    lezginskiy: {
        label: "Кумыкский хинкал",
        defaultMeat: "kurica",
        photos: {
            govyadina: "img/menu/lezginskiy-govyadina.jpg",
            baranina: "img/menu/lezginskiy-baranina.jpg",
            kurica: "img/menu/lezginskiy-kurica.jpg",
            myaso: "img/menu/lezginskiy-myaso.jpg",
            kolbasa: "img/menu/lezginskiy-kolbasa.jpg",
        },
    },
    zhizhig: {
        label: "Жижиг-галнаш",
        defaultMeat: "baranina",
        photos: {
            govyadina: "img/menu/zhizhig-govyadina.jpg",
            baranina: "img/menu/zhizhig-baranina.jpg",
            kurica: "img/menu/zhizhig-kurica.jpg",
            myaso: "img/menu/zhizhig-myaso.jpg",
            kolbasa: "img/menu/zhizhig-kolbasa.jpg",
        },
    },
    ahyar: {
        label: "Ахьар галнаш",
        defaultMeat: "baranina",
        photos: {
            govyadina: "img/menu/ahyar-govyadina.jpg",
            baranina: "img/menu/ahyar-baranina.jpg",
            kurica: "img/menu/ahyar-kurica.jpg",
            myaso: "img/menu/ahyar-myaso.jpg",
            kolbasa: "img/menu/ahyar-kolbasa.jpg",
        },
    },
};

const modal = document.getElementById('meatModal');
const modalPhoto = document.getElementById('modalPhoto');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalTotal = document.getElementById('modalTotal');
const meatButtons = document.querySelectorAll('.meat__item');

let currentDish = null;
let lastFocused = null;

function selectMeat(button) {
    meatButtons.forEach(function (item) {
        item.classList.toggle('meat__item--active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
    });
    modalTotal.textContent = button.dataset.price + ' ₽';

    const src = currentDish.photos[button.dataset.meat];
    modalPhoto.replaceChildren();
    modalPhoto.hidden = !src;

    if (src) {
        const image = new Image();
        const meat = button.firstElementChild.textContent;
        image.width = image.height = 600;
        image.src = src;
        image.alt = currentDish.label + ' · ' + meat;
        image.decoding = 'async';
        modalPhoto.append(image);
    }
}

function openModal(card, trigger = card) {
    currentDish = khinkalPhotos[card.dataset.dish];
    lastFocused = trigger;

    modalTitle.textContent = currentDish.label;
    modalDesc.textContent = card.querySelector('.dish__desc').textContent;
    const defaultButton = Array.from(meatButtons).find(function (button) {
        return button.dataset.meat === currentDish.defaultMeat;
    });
    selectMeat(defaultButton);

    modal.classList.add('modal--open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    modal.querySelector('.modal__body').scrollTop = 0;
    modal.querySelector('.modal__close').focus();
}

function closeModal() {
    modal.classList.remove('modal--open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');

    if (lastFocused) {
        lastFocused.focus();
    }
}

document.querySelectorAll('[data-open]').forEach(button => {
    button.addEventListener('click', () => {
        const card = document.querySelector('#khinkal [data-dish="' + button.dataset.open + '"]');
        openModal(card, button);
    });
});

document.addEventListener('click', event => {
    const card = event.target.closest('.dish--choose');
    if (card) openModal(card);
});

document.addEventListener('keydown', event => {
    if (event.target.matches('.dish--choose') && ['Enter', ' '].includes(event.key)) {
        event.preventDefault();
        openModal(event.target);
    }
});

meatButtons.forEach(function (button) {
    button.addEventListener('click', function () {
        selectMeat(button);
    });
});

modal.querySelectorAll('[data-close]').forEach(function (element) {
    element.addEventListener('click', closeModal);
});

document.addEventListener('keydown', function (event) {
    if (!modal.classList.contains('modal--open')) {
        if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
            setMobileMenu(false);
            burger.focus();
        }
        return;
    }
    if (event.key === 'Escape') {
        closeModal();
    }
    if (event.key === 'Tab') {
        const focusable = modal.querySelectorAll('button, a[href]');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
});

function goToCategory(id) {
    clearSearch();
    showCategory(id);
    const bar = document.querySelector(window.innerWidth <= 640 ? '.menu__picker' : '.menu__tabs');
    const active = document.querySelector('.menu__tab--active');
    bar.scrollLeft = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2;
    document.getElementById(id).style.scrollMarginTop = bar.offsetHeight + 'px';
    document.getElementById(id).scrollIntoView({behavior:'instant'});
}
document.querySelectorAll('[data-category]').forEach(link => {
    link.addEventListener('click', event => {
        event.preventDefault();
        goToCategory(link.dataset.category);
        const panel = document.getElementById(link.dataset.category);
        panel.tabIndex = -1;
        panel.focus({preventScroll:true});
    });
});
document.querySelector('.header__inner').addEventListener('click',event=>{
    if(event.target.closest('a')) setMobileMenu(false);
});
const viewer = document.getElementById('viewer');
const gallery = [...document.querySelectorAll('.gallery__item')];
let photoIndex = 0;
function showPhoto(index) {
    photoIndex = (index + gallery.length) % gallery.length;
    const photo = gallery[photoIndex].querySelector('img').cloneNode();
    photo.loading = 'eager';
    viewer.querySelector('img')?.remove();
    viewer.append(photo);
    viewer.setAttribute('aria-label', photo.alt);
}
gallery.forEach((button, index) => {
    button.addEventListener('click', () => {
        showPhoto(index);
        viewer.showModal();
        viewer.querySelector('.modal__close').focus();
    });
});
viewer.addEventListener('click',event => {
    if (event.target.matches('.prev')) showPhoto(photoIndex-1);
    else if (event.target.matches('.next')) showPhoto(photoIndex+1);
    else viewer.close();
});
viewer.addEventListener('keydown',event => {
    if (event.key === 'ArrowLeft') showPhoto(photoIndex-1);
    if (event.key === 'ArrowRight') showPhoto(photoIndex+1);
});

// Поиск по всем разделам без изменения исходных карточек.
const input = document.getElementById('findDish');
const catalog = document.getElementById('menu');
const results = catalog.querySelector('.results');
const grid = results.querySelector('.menu__grid');
const normalize = value => value.toLowerCase().replaceAll('ё','е').replace(/[-–—]/g,' ');
const dishes = [...catalog.querySelectorAll('.menu__panel .dish,.menu__panel .menu__row')].map(item=>{
    const category = catalog.querySelector('[data-tab="'+item.closest('.menu__panel').id+'"]').textContent;
    return {item, terms:normalize(category+' '+item.textContent)};
});
function clearSearch(){
    input.value = '';
    results.hidden = true;
    catalog.classList.remove('searching');
    grid.replaceChildren();
}
input.addEventListener('input',()=>{
    const value = normalize(input.value.trim());
    if (!value) return clearSearch();
    const words = value.split(/\s+/);
    const matches = dishes.filter(dish=>words.every(word=>dish.terms.includes(word)));
    results.hidden = false;
    catalog.classList.add('searching');
    results.querySelector('p').textContent = matches.length ? 'Найдено позиций — '+matches.length : 'Блюдо не найдено. Попробуйте другое название.';
    grid.replaceChildren(...matches.map(({item})=>{
        if (item.matches('.dish')) return item.cloneNode(true);
        const wrapper = document.createElement('article');
        wrapper.className = 'menu__row';
        wrapper.innerHTML = item.innerHTML;
        return wrapper;
    }));
});
results.querySelector('button').addEventListener('click',()=>{
    clearSearch();
    input.focus();
});
input.addEventListener('keydown', event=>{
    if (event.key === 'Escape') clearSearch();
});

const hero = document.querySelector('.hero');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduceMotion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
            if(entry.isIntersecting){
                entry.target.classList.remove('pending');
                observer.unobserve(entry.target);
            }
        });
    });
    document.querySelectorAll('.section__title,.arch,.route ol,.reviews,.gallery').forEach(el=>{
        el.classList.add('reveal','pending');
        observer.observe(el);
    });
}

// Эффекты запускаются только при движении вниз. Смена направления
// сразу возвращает обычное состояние, без обратного проигрывания.
const word = hero.querySelector('.word');
const metrics = [...document.querySelectorAll('.facts__item')].map(item => ({
    item,
    path: item.querySelector('path'),
    label: item.querySelector('.facts__label'),
    value: item.querySelector('.facts__value'),
    stage: 0
}));
let lastY = Math.max(0, scrollY);
let armed = lastY < 12;
const effects = new Set();
function play(node, frames, duration, delay = 0, easing = 'cubic-bezier(.2,.7,.25,1)') {
    const animation = node.animate(frames, {duration, delay, easing, fill:'backwards'});
    effects.add(animation);
    animation.onfinish = () => effects.delete(animation);
}
function stopExit() {
    effects.forEach(effect => effect.cancel());
    effects.clear();
}
function leaveHero() {
    // Оба слоя фото увеличиваются синхронно, чтобы граница хребта не двоилась.
    hero.querySelectorAll('.landscape').forEach(layer => {
        play(layer, [{scale:'1'}, {scale:'1.045',offset:.46}, {scale:'1'}], 1500, 0, 'ease-in-out');
    });
    play(word, [
        {transform:'translateY(0) scale(1)'},
        {transform:'translateY(.10em) scale(.97)',offset:.45},
        {transform:'translateY(0) scale(1)'}
    ], 1350, 0, 'ease-in-out');
    hero.querySelectorAll('.tile').forEach((tile,i) => {
        play(tile, [
            {transform:'translateY(0)',boxShadow:'inset 0 0 0 1px transparent'},
            {transform:'translateY(-9px)',boxShadow:'inset 0 0 0 1px #efb57999',offset:.42},
            {transform:'translateY(0)',boxShadow:'inset 0 0 0 1px transparent'}
        ], 760, 85*i, 'ease-in-out');
    });
}
function showFacts() {
    // Отдельные пороги для значка, подписи и значения нужны при медленной
    // прокрутке и при переносе показателей в два ряда на телефоне.
    const columns = metrics[2].item.offsetTop === metrics[0].item.offsetTop ? 4 : 2;
    metrics.forEach((m,index) => {
        if (m.stage === 3) return;
        const bounds = m.item.getBoundingClientRect();
        if (bounds.bottom <= 0) { m.stage = 3; return; }
        const delay = (index % columns)*105;
        if (m.stage === 0 && bounds.top + 8 < innerHeight) {
            m.stage = 1;
            const length = m.path.getTotalLength()+1;
            play(m.path, [
                {strokeDasharray:String(length),strokeDashoffset:String(length),opacity:0},
                {strokeDasharray:String(length),strokeDashoffset:'0',opacity:1}
            ], 850, delay);
            play(m.item, [{borderLeftColor:'transparent'}, {borderLeftColor:'rgba(255,255,255,.21)'}], 750, delay);
        }
        if (m.stage === 1 && m.label.getBoundingClientRect().top < innerHeight+2) {
            m.stage = 2;
            play(m.label, [{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}], 580, delay+80);
        }
        if (m.stage === 2 && m.value.getBoundingClientRect().top < innerHeight+2) {
            m.stage = 3;
            play(m.value, [
                {opacity:0,transform:'translateY(22px)',clipPath:'inset(0 0 100% 0)'},
                {opacity:1,transform:'translateY(0)',clipPath:'inset(0 0 0 0)'}
            ], 720, delay+150);
        }
    });
}
reduceMotion.addEventListener('change', stopExit);
window.addEventListener('scroll', () => {
    const y = Math.max(0,scrollY);
    const down = y > lastY;
    if (y < lastY) {
        stopExit();
        if (y <= 3) armed = true;
        metrics.forEach(m => {
            if (m.stage && m.item.getBoundingClientRect().top >= innerHeight) m.stage = 0;
        });
    }
    lastY = y;
    if (!down || reduceMotion.matches || !word.animate) return;
    if (armed && y >= 12) {
        armed = false;
        if (y < hero.offsetHeight*.65) leaveHero();
    }
    if (metrics.some(m=>m.stage<3)) showFacts();
}, {passive:true});
