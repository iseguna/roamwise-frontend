(() => {
  'use strict';

  const state = {
    user: null, csrf: '', guides: [], page: 'home', slug: null,
    search: '', region: 'All regions', modal: null, toastTimer: null,
    menuOpen: false, adminTab: 'overview', adminCache: {}, paymentsEnabled: false,
    membership: { monthlyAmountCents: 500, yearlyAmountCents: 5000 }, costDatasets: [],
    turnstileSiteKey: '', supportEmail: '', turnstileScriptLoading: false, threadId: null, reportTarget: null, reviewRoute: null, routeReviewData: null, leaderboardData: null, avatarCategory: 'All', reviewRating: 5,
    selectedDonation: 500, accountTab: 'profile', plannerDraft: [], plannerSaved: [], plannerPrefill: null,
    paypalDonationsEnabled: false,
    cookieConsent: (() => { try { return localStorage.getItem('roamwise-cookie-consent'); } catch { return null; } })(),
    showCookieConsent: false
  };
  const app = document.getElementById('app');
  const money = (cents, currency = 'eur') => new Intl.NumberFormat(undefined, { style: 'currency', currency: String(currency || 'eur').toUpperCase() }).format((Number(cents) || 0) / 100);
  const date = (value) => value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const safeUrl = (value) => {
    try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; }
    catch (_) { return ''; }
  };
  const initials = (name) => String(name || 'R').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
  const statusClass = (status) => ['PENDING', 'FAILED', 'SUSPENDED', 'REFUNDED'].includes(status) ? status.toLowerCase() : '';
  const AVATAR_CATALOG = [{"id":"avatar-001","name":"Eiffel Tower","category":"Landmarks","emoji":"🗼","palette":["#dff1d2","#73b98c","#175d45"]},{"id":"avatar-002","name":"Statue of Liberty","category":"Landmarks","emoji":"🗽","palette":["#dceefa","#68b8de","#155b78"]},{"id":"avatar-003","name":"Roman Colosseum","category":"Landmarks","emoji":"🏛️","palette":["#fde8c6","#edaa58","#81502a"]},{"id":"avatar-004","name":"Great Pyramid","category":"Landmarks","emoji":"🔺","palette":["#f4def0","#cc8abd","#743968"]},{"id":"avatar-005","name":"Taj Mahal","category":"Landmarks","emoji":"🕌","palette":["#e1e6fa","#849bd9","#354a8c"]},{"id":"avatar-006","name":"Big Ben","category":"Landmarks","emoji":"🕰️","palette":["#f9e3df","#e88b79","#843c36"]},{"id":"avatar-007","name":"Japanese Pagoda","category":"Landmarks","emoji":"🏯","palette":["#d9f1ed","#65bdb2","#17645a"]},{"id":"avatar-008","name":"Fairytale Castle","category":"Landmarks","emoji":"🏰","palette":["#f2edcc","#d0b851","#65531e"]},{"id":"avatar-009","name":"Golden Gate Bridge","category":"Landmarks","emoji":"🌉","palette":["#e3e7e9","#95a9b5","#425462"]},{"id":"avatar-010","name":"Acropolis","category":"Landmarks","emoji":"🏛️","palette":["#eee0d4","#bd9270","#63452f"]},{"id":"avatar-011","name":"Coastal Lighthouse","category":"Landmarks","emoji":"🚨","palette":["#dff1d2","#73b98c","#175d45"]},{"id":"avatar-012","name":"Machu Picchu","category":"Landmarks","emoji":"🏔️","palette":["#dceefa","#68b8de","#155b78"]},{"id":"avatar-013","name":"Sagrada Família","category":"Landmarks","emoji":"⛪","palette":["#fde8c6","#edaa58","#81502a"]},{"id":"avatar-014","name":"Sydney Opera House","category":"Landmarks","emoji":"🎭","palette":["#f4def0","#cc8abd","#743968"]},{"id":"avatar-015","name":"Stonehenge","category":"Landmarks","emoji":"🗿","palette":["#e1e6fa","#849bd9","#354a8c"]},{"id":"avatar-016","name":"Leaning Tower","category":"Landmarks","emoji":"🗼","palette":["#f9e3df","#e88b79","#843c36"]},{"id":"avatar-017","name":"Torii Gate","category":"Landmarks","emoji":"⛩️","palette":["#d9f1ed","#65bdb2","#17645a"]},{"id":"avatar-018","name":"Mount Fuji","category":"Landmarks","emoji":"🗻","palette":["#f2edcc","#d0b851","#65531e"]},{"id":"avatar-019","name":"Santorini Village","category":"Landmarks","emoji":"🏘️","palette":["#e3e7e9","#95a9b5","#425462"]},{"id":"avatar-020","name":"Petra Treasury","category":"Landmarks","emoji":"🏜️","palette":["#eee0d4","#bd9270","#63452f"]},{"id":"avatar-021","name":"Alhambra Palace","category":"Landmarks","emoji":"🏰","palette":["#dff1d2","#73b98c","#175d45"]},{"id":"avatar-022","name":"Kremlin Towers","category":"Landmarks","emoji":"🏰","palette":["#dceefa","#68b8de","#155b78"]},{"id":"avatar-023","name":"Chichén Itzá","category":"Landmarks","emoji":"🛕","palette":["#fde8c6","#edaa58","#81502a"]},{"id":"avatar-024","name":"Blue Mosque","category":"Landmarks","emoji":"🕌","palette":["#f4def0","#cc8abd","#743968"]},{"id":"avatar-025","name":"Notre-Dame","category":"Landmarks","emoji":"⛪","palette":["#e1e6fa","#849bd9","#354a8c"]},{"id":"avatar-026","name":"Dutch Windmill","category":"Landmarks","emoji":"🌬️","palette":["#f9e3df","#e88b79","#843c36"]},{"id":"avatar-027","name":"Burj Khalifa","category":"Landmarks","emoji":"🏙️","palette":["#d9f1ed","#65bdb2","#17645a"]},{"id":"avatar-028","name":"Christ the Redeemer","category":"Landmarks","emoji":"⛰️","palette":["#f2edcc","#d0b851","#65531e"]},{"id":"avatar-029","name":"Neuschwanstein Castle","category":"Landmarks","emoji":"🏰","palette":["#e3e7e9","#95a9b5","#425462"]},{"id":"avatar-030","name":"Rialto Bridge","category":"Landmarks","emoji":"🌉","palette":["#eee0d4","#bd9270","#63452f"]},{"id":"avatar-031","name":"Hagia Sophia","category":"Landmarks","emoji":"🕌","palette":["#dff1d2","#73b98c","#175d45"]},{"id":"avatar-032","name":"Angkor Wat","category":"Landmarks","emoji":"🛕","palette":["#dceefa","#68b8de","#155b78"]},{"id":"avatar-033","name":"Giza Sphinx","category":"Landmarks","emoji":"🦁","palette":["#fde8c6","#edaa58","#81502a"]},{"id":"avatar-034","name":"Parthenon","category":"Landmarks","emoji":"🏛️","palette":["#f4def0","#cc8abd","#743968"]},{"id":"avatar-035","name":"Atomium","category":"Landmarks","emoji":"⚛️","palette":["#e1e6fa","#849bd9","#354a8c"]},{"id":"avatar-036","name":"Red Fox","category":"Animals","emoji":"🦊","palette":["#f9e3df","#e88b79","#843c36"]},{"id":"avatar-037","name":"Giant Panda","category":"Animals","emoji":"🐼","palette":["#d9f1ed","#65bdb2","#17645a"]},{"id":"avatar-038","name":"Sea Turtle","category":"Animals","emoji":"🐢","palette":["#f2edcc","#d0b851","#65531e"]},{"id":"avatar-039","name":"Desert Camel","category":"Animals","emoji":"🐪","palette":["#e3e7e9","#95a9b5","#425462"]},{"id":"avatar-040","name":"Flamingo","category":"Animals","emoji":"🦩","palette":["#eee0d4","#bd9270","#63452f"]},{"id":"avatar-041","name":"Blue Whale","category":"Animals","emoji":"🐋","palette":["#dff1d2","#73b98c","#175d45"]},{"id":"avatar-042","name":"Dolphin","category":"Animals","emoji":"🐬","palette":["#dceefa","#68b8de","#155b78"]},{"id":"avatar-043","name":"Mountain Ibex","category":"Animals","emoji":"🐐","palette":["#fde8c6","#edaa58","#81502a"]},{"id":"avatar-044","name":"Golden Eagle","category":"Animals","emoji":"🦅","palette":["#f4def0","#cc8abd","#743968"]},{"id":"avatar-045","name":"Toucan","category":"Animals","emoji":"🦜","palette":["#e1e6fa","#849bd9","#354a8c"]},{"id":"avatar-046","name":"Sloth","category":"Animals","emoji":"🦥","palette":["#f9e3df","#e88b79","#843c36"]},{"id":"avatar-047","name":"Elephant","category":"Animals","emoji":"🐘","palette":["#d9f1ed","#65bdb2","#17645a"]},{"id":"avatar-048","name":"Lion","category":"Animals","emoji":"🦁","palette":["#f2edcc","#d0b851","#65531e"]},{"id":"avatar-049","name":"Ginger Cat","category":"Animals","emoji":"🐱","palette":["#e3e7e9","#95a9b5","#425462"]},{"id":"avatar-050","name":"Golden Retriever","category":"Animals","emoji":"🐶","palette":["#eee0d4","#bd9270","#63452f"]},{"id":"avatar-051","name":"Rabbit","category":"Animals","emoji":"🐰","palette":["#dff1d2","#73b98c","#175d45"]},{"id":"avatar-052","name":"Brown Bear","category":"Animals","emoji":"🐻","palette":["#dceefa","#68b8de","#155b78"]},{"id":"avatar-053","name":"Scarlet Macaw","category":"Animals","emoji":"🦜","palette":["#fde8c6","#edaa58","#81502a"]},{"id":"avatar-054","name":"Seahorse","category":"Animals","emoji":"🐠","palette":["#f4def0","#cc8abd","#743968"]},{"id":"avatar-055","name":"Hedgehog","category":"Animals","emoji":"🦔","palette":["#e1e6fa","#849bd9","#354a8c"]},{"id":"avatar-056","name":"River Otter","category":"Animals","emoji":"🦦","palette":["#f9e3df","#e88b79","#843c36"]},{"id":"avatar-057","name":"Giraffe","category":"Animals","emoji":"🦒","palette":["#d9f1ed","#65bdb2","#17645a"]},{"id":"avatar-058","name":"Koala","category":"Animals","emoji":"🐨","palette":["#f2edcc","#d0b851","#65531e"]},{"id":"avatar-059","name":"Raccoon","category":"Animals","emoji":"🦝","palette":["#e3e7e9","#95a9b5","#425462"]},{"id":"avatar-060","name":"Puffin","category":"Animals","emoji":"🐧","palette":["#eee0d4","#bd9270","#63452f"]},{"id":"avatar-061","name":"Butterfly","category":"Animals","emoji":"🦋","palette":["#dff1d2","#73b98c","#175d45"]},{"id":"avatar-062","name":"Harbour Seal","category":"Animals","emoji":"🦭","palette":["#dceefa","#68b8de","#155b78"]},{"id":"avatar-063","name":"Snowy Owl","category":"Animals","emoji":"🦉","palette":["#fde8c6","#edaa58","#81502a"]},{"id":"avatar-064","name":"Peacock","category":"Animals","emoji":"🦚","palette":["#f4def0","#cc8abd","#743968"]},{"id":"avatar-065","name":"Zebra","category":"Animals","emoji":"🦓","palette":["#e1e6fa","#849bd9","#354a8c"]},{"id":"avatar-066","name":"Kangaroo","category":"Animals","emoji":"🦘","palette":["#f9e3df","#e88b79","#843c36"]},{"id":"avatar-067","name":"Llama","category":"Animals","emoji":"🦙","palette":["#d9f1ed","#65bdb2","#17645a"]},{"id":"avatar-068","name":"Monkey","category":"Animals","emoji":"🐒","palette":["#f2edcc","#d0b851","#65531e"]},{"id":"avatar-069","name":"Red Deer","category":"Animals","emoji":"🦌","palette":["#e3e7e9","#95a9b5","#425462"]},{"id":"avatar-070","name":"Squirrel","category":"Animals","emoji":"🐿️","palette":["#eee0d4","#bd9270","#63452f"]},{"id":"avatar-071","name":"Tree Frog","category":"Animals","emoji":"🐸","palette":["#dff1d2","#73b98c","#175d45"]},{"id":"avatar-072","name":"Chameleon","category":"Animals","emoji":"🦎","palette":["#dceefa","#68b8de","#155b78"]},{"id":"avatar-073","name":"Octopus","category":"Animals","emoji":"🐙","palette":["#fde8c6","#edaa58","#81502a"]},{"id":"avatar-074","name":"Crab","category":"Animals","emoji":"🦀","palette":["#f4def0","#cc8abd","#743968"]},{"id":"avatar-075","name":"Penguin","category":"Animals","emoji":"🐧","palette":["#e1e6fa","#849bd9","#354a8c"]},{"id":"avatar-076","name":"Wild Horse","category":"Animals","emoji":"🐎","palette":["#f9e3df","#e88b79","#843c36"]},{"id":"avatar-077","name":"Crocodile","category":"Animals","emoji":"🐊","palette":["#d9f1ed","#65bdb2","#17645a"]},{"id":"avatar-078","name":"Tiger","category":"Animals","emoji":"🐅","palette":["#f2edcc","#d0b851","#65531e"]},{"id":"avatar-079","name":"Polar Bear","category":"Animals","emoji":"🐻‍❄️","palette":["#e3e7e9","#95a9b5","#425462"]},{"id":"avatar-080","name":"Swan","category":"Animals","emoji":"🦢","palette":["#eee0d4","#bd9270","#63452f"]},{"id":"avatar-081","name":"Backpacker Pack","category":"Travel","emoji":"🎒","palette":["#dff1d2","#73b98c","#175d45"]},{"id":"avatar-082","name":"Hiking Boot","category":"Travel","emoji":"🥾","palette":["#dceefa","#68b8de","#155b78"]},{"id":"avatar-083","name":"Explorer Compass","category":"Travel","emoji":"🧭","palette":["#fde8c6","#edaa58","#81502a"]},{"id":"avatar-084","name":"Mountain Tent","category":"Travel","emoji":"⛺","palette":["#f4def0","#cc8abd","#743968"]},{"id":"avatar-085","name":"Travel Camera","category":"Travel","emoji":"📷","palette":["#e1e6fa","#849bd9","#354a8c"]},{"id":"avatar-086","name":"Folded Map","category":"Travel","emoji":"🗺️","palette":["#f9e3df","#e88b79","#843c36"]},{"id":"avatar-087","name":"Touring Bicycle","category":"Travel","emoji":"🚲","palette":["#d9f1ed","#65bdb2","#17645a"]},{"id":"avatar-088","name":"Rail Journey","category":"Travel","emoji":"🚆","palette":["#f2edcc","#d0b851","#65531e"]},{"id":"avatar-089","name":"Ferry Boat","category":"Travel","emoji":"⛴️","palette":["#e3e7e9","#95a9b5","#425462"]},{"id":"avatar-090","name":"Passport","category":"Travel","emoji":"🛂","palette":["#eee0d4","#bd9270","#63452f"]},{"id":"avatar-091","name":"Rolling Suitcase","category":"Travel","emoji":"🧳","palette":["#dff1d2","#73b98c","#175d45"]},{"id":"avatar-092","name":"Sleeping Bag","category":"Travel","emoji":"🛌","palette":["#dceefa","#68b8de","#155b78"]},{"id":"avatar-093","name":"Water Bottle","category":"Travel","emoji":"🍼","palette":["#fde8c6","#edaa58","#81502a"]},{"id":"avatar-094","name":"Trail Marker","category":"Travel","emoji":"🪧","palette":["#f4def0","#cc8abd","#743968"]},{"id":"avatar-095","name":"World Globe","category":"Travel","emoji":"🌍","palette":["#e1e6fa","#849bd9","#354a8c"]},{"id":"avatar-096","name":"Binoculars","category":"Travel","emoji":"🔭","palette":["#f9e3df","#e88b79","#843c36"]},{"id":"avatar-097","name":"Sun Hat","category":"Travel","emoji":"👒","palette":["#d9f1ed","#65bdb2","#17645a"]},{"id":"avatar-098","name":"Campfire","category":"Travel","emoji":"🔥","palette":["#f2edcc","#d0b851","#65531e"]},{"id":"avatar-099","name":"Kayak","category":"Travel","emoji":"🛶","palette":["#e3e7e9","#95a9b5","#425462"]},{"id":"avatar-100","name":"Hot Air Balloon","category":"Travel","emoji":"🎈","palette":["#eee0d4","#bd9270","#63452f"]}];

  const avatarFor = (id) => AVATAR_CATALOG.find((avatar) => avatar.id === id) || AVATAR_CATALOG[0];
  function avatarHtml(id, size = 54) {
    const avatar = avatarFor(id);
    const [start, end, ink] = avatar.palette;
    return `<span class="rw-avatar-art" style="--avatar-start:${start};--avatar-end:${end};--avatar-ink:${ink};--avatar-size:${size}px" role="img" aria-label="${escapeHtml(avatar.name)}"><img src="/avatars/${avatar.id}.svg" alt="" width="${size}" height="${size}" loading="lazy"></span>`;
  }
  const slugPart = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100);
  const routeKeyFor = (countrySlug, routeName) => `${countrySlug}--${slugPart(routeName)}`;
  const starString = (rating) => '★'.repeat(Math.max(0, Math.min(5, Math.round(Number(rating)||0))) ) + '☆'.repeat(5-Math.max(0, Math.min(5, Math.round(Number(rating)||0))));
  const pointsLevel = (points) => { const levels=[[0,'Newcomer'],[20,'Explorer'],[50,'Trail Scout'],[100,'Pathfinder'],[200,'Wayfinder'],[350,'Globetrotter'],[600,'Trailblazer'],[1000,'Roamwise Legend']]; return levels.filter(([min])=>points>=min).at(-1)?.[1] || 'Newcomer'; };
  function routeMetaFromKey(key) {
    const [countrySlug, ...tail] = String(key||'').split('--');
    const guide = state.guides.find((g)=>g.slug===countrySlug);
    const routeSlug = tail.join('--');
    const route = (REGIONAL_ROUTES[countrySlug]||[{name:`${guide?.capital||'Capital'} & nearby region`,stops:`${guide?.capital||'Capital'} → nearby towns → a nature or cultural stop`,days:'3–5 days',note:'Build a custom regional sequence in the full planner.'}]).find((item)=>slugPart(item.name)===routeSlug);
    return { routeKey:key, countrySlug, country:guide?.country || countrySlug, region:route?.name || 'Regional route', routeName:route?.name || routeSlug.split('-').map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' '), stops:route?.stops || '', days:route?.days || '' };
  }
  function routeRatingSummary(data) {
    const count=Number(data?.reviewCount)||0, average=Number(data?.averageRating)||0;
    return count ? `${average.toFixed(1)} ★ · ${count} ${count===1?'review':'reviews'}` : 'No reviews yet';
  }
  function userHasFullAccess(u=state.user) { return Boolean(u && (u.role === 'ADMIN' || u.hasFullAccess || ['active','trialing'].includes(u.subscriptionStatus) || (u.supporterAccessUntil && Date.parse(u.supporterAccessUntil) > Date.now()))); }

  async function getCsrf() {
    try {
      const response = await fetch('/api/auth/csrf', { credentials: 'same-origin' });
      const data = await response.json();
      state.csrf = data.csrfToken || '';
    } catch (_) { state.csrf = ''; }
  }

  async function api(path, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = { ...(options.headers || {}) };
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) headers['X-CSRF-Token'] = state.csrf;
    const response = await fetch(path, {
      method, headers, credentials: 'same-origin',
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });
    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await response.json() : await response.text();
    if (!response.ok) {
      const message = data && data.error ? data.error : `Request failed (${response.status}).`;
      if (response.status === 403 && /Security token/.test(message)) {
        await getCsrf();
      }
      throw new Error(message);
    }
    return data;
  }

  function toast(message, error = false) {
    let node = document.querySelector('.toast');
    if (!node) { node = document.createElement('div'); node.className = 'toast'; document.body.appendChild(node); }
    node.textContent = message;
    node.classList.toggle('error', Boolean(error));
    node.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => node.classList.remove('show'), 3400);
  }

  const pageNames=['home','guides','account','admin','support','planner','contact','forum','thread','report','sitemap','privacy','terms','cookies','disclaimer','community-guidelines','leaderboard','route-reviews'];
  function routePath(page, slug=null){const paths={home:'/',guides:'/guides',account:'/account',admin:'/admin',support:'/support',planner:'/planner',contact:'/contact',forum:'/forum',report:'/report-content',sitemap:'/site-map',privacy:'/privacy',terms:'/terms',cookies:'/cookies',disclaimer:'/travel-disclaimer','community-guidelines':'/community-guidelines',leaderboard:'/leaderboard'};if(page==='guide')return `/guides/${encodeURIComponent(slug||'')}`;if(page==='thread')return `/forum/${encodeURIComponent(slug||'')}`;if(page==='route-reviews')return `/route-reviews/${encodeURIComponent(slug||'')}`;return paths[page]||'/';}
  function routeHref(page,slug=null){return routePath(page,slug);}
  function navigate(page, slug = null) {
    state.page = page; state.slug = slug; state.threadId = page==='thread'?slug:null; state.modal = null; state.menuOpen = false;
    const path = routePath(page,slug); if (location.pathname !== path || location.hash) history.pushState(null, '', path);
    render(); window.scrollTo({ top: 0, behavior: 'smooth' });
    if (page === 'admin') loadAdminTab(); if (page === 'account') loadAccount(); if (page === 'planner') loadPlannerTrips();
    if (page === 'forum') loadForum(); if (page === 'thread') loadForumThread(slug); if(page==='leaderboard')loadLeaderboard(); if(page==='route-reviews')loadRouteReviews(slug);
  }

  function parseHash() {
    const rawPath=decodeURIComponent(location.pathname||'/');const path=rawPath.length>1?rawPath.replace(/\/+$/,''):rawPath;
    if(path.startsWith('/guides/')){state.page='guide';state.slug=path.slice('/guides/'.length);}
    else if(path.startsWith('/route-reviews/')){state.page='route-reviews';state.slug=path.slice('/route-reviews/'.length);state.reviewRoute=routeMetaFromKey(state.slug);}
    else if(path.startsWith('/forum/')){state.page='thread';state.slug=path.slice('/forum/'.length);state.threadId=state.slug;}
    else {const map={'/':'home','/guides':'guides','/account':'account','/admin':'admin','/support':'support','/planner':'planner','/contact':'contact','/forum':'forum','/report-content':'report','/site-map':'sitemap','/privacy':'privacy','/terms':'terms','/cookies':'cookies','/travel-disclaimer':'disclaimer','/community-guidelines':'community-guidelines','/leaderboard':'leaderboard'};const raw=location.hash.replace(/^#/,'');if(raw.startsWith('guide/')){state.page='guide';state.slug=decodeURIComponent(raw.slice(6));}else if(raw.startsWith('thread/')){state.page='thread';state.slug=decodeURIComponent(raw.slice(7));state.threadId=state.slug;}else if(pageNames.includes(raw)){state.page=raw;state.slug=null;}else {state.page=map[path]||'home';state.slug=null;}}
    state.modal = null; render();
    if (state.page === 'account') loadAccount(); if (state.page === 'admin') loadAdminTab(); if (state.page === 'planner') loadPlannerTrips();
    if (state.page === 'forum') loadForum(); if (state.page === 'thread') loadForumThread(state.threadId); if(state.page==='leaderboard')loadLeaderboard(); if(state.page==='route-reviews')loadRouteReviews(state.slug);
  }

  function openAuth(mode = 'signin') { state.modal = { type: 'auth', mode }; render(); }
  function openDonate() { state.modal = { type: 'donate' }; render(); }
  function closeModal() { state.modal = null; render(); }

  function header() {
    return `<header class="site-header"><div class="header-inner">
      <a class="brand" href="${routeHref('home')}" data-nav="home"><span class="brand-mark small">R</span><span>roamwise<span class="brand-sub">independent travel, smarter</span></span></a>
      <nav class="main-nav ${state.menuOpen ? 'open' : ''}">
        <button class="nav-link ${state.page === 'home' ? 'active' : ''}" data-nav="home">Home</button>
        <button class="nav-link ${['guides', 'guide'].includes(state.page) ? 'active' : ''}" data-nav="guides">Country guides</button>
        <button class="nav-link ${state.page === 'planner' ? 'active' : ''}" data-nav="planner">Trip planner</button>
        <button class="nav-link ${state.page === 'forum' || state.page === 'thread' ? 'active' : ''}" data-nav="forum">Community</button>
        <button class="nav-link ${state.page === 'leaderboard' || state.page === 'route-reviews' ? 'active' : ''}" data-nav="leaderboard">Reviews & ranks</button><button class="nav-link ${state.page === 'support' ? 'active' : ''}" data-nav="support">Support us</button>
        ${state.user?.role === 'ADMIN' ? '<button class="nav-link" data-nav="admin">Admin</button>' : ''}
      </nav>
      <div class="header-actions">
        ${state.user ? `<button class="btn btn-light btn-sm" data-nav="account">${avatarHtml(state.user.avatarId,28)} ${escapeHtml(state.user.name.split(' ')[0])} · Account</button><button class="btn btn-primary btn-sm" data-action="logout">Sign out</button>` : `<button class="btn btn-light btn-sm" data-action="signin">Sign in</button><button class="btn btn-primary btn-sm" data-action="signup">Join free ↗</button>`}
      </div>
      <button class="menu-toggle" data-action="menu" aria-label="Toggle navigation">☰</button>
    </div></header>${cookieConsentPanel()}`;
  }

  function cookieConsentPanel() {
    if (!state.showCookieConsent && state.cookieConsent) return '';
    return `<section class="cookie-consent" role="region" aria-labelledby="cookie-consent-title">
      <div class="cookie-consent-copy"><strong id="cookie-consent-title">Your privacy choices</strong><p>Roamwise uses essential storage for site functions. Optional analytics or advertising are not currently enabled. Choose whether to allow optional cookies if they are added.</p><a href="${routeHref('cookies')}" data-nav="cookies">Read our cookie policy</a></div>
      <div class="cookie-consent-actions"><button type="button" class="btn btn-light btn-sm" data-cookie-consent="reject">Reject all</button><button type="button" class="btn btn-ghost btn-sm" data-cookie-consent="reject">Reject non-essential</button><button type="button" class="btn btn-primary btn-sm" data-cookie-consent="accept">Accept all</button></div>
    </section>`;
  }

  function footer() {
    return `<footer class="site-footer"><div class="footer-inner">
      <div><a class="brand" href="${routeHref('home')}" data-nav="home"><span class="brand-mark small">R</span><span>roamwise<span class="brand-sub">go further. spend less.</span></span></a><p class="footer-copy">A practical, independent backpacker's companion for discovering Europe and North Africa without spending more than you need to. Plan thoughtfully, travel respectfully.</p></div>
      <div class="footer-col"><strong>Explore</strong><a href="${routeHref('guides')}" data-nav="guides">Country guides</a><a href="${routeHref('forum')}" data-nav="forum">Backpacker forum</a><a href="${routeHref('planner')}" data-nav="planner">Trip planner</a><a href="${routeHref('support')}" data-nav="support">Support the project</a><a href="https://www.gov.uk/foreign-travel-advice" target="_blank" rel="noopener">Travel advice ↗</a></div>
      <div class="footer-col"><strong>Help & information</strong><a href="${routeHref('contact')}" data-nav="contact">Contact Roamwise</a><a href="${routeHref('sitemap')}" data-nav="sitemap">Site map</a><a href="${routeHref('privacy')}" data-nav="privacy">Privacy notice</a><a href="${routeHref('terms')}" data-nav="terms">Terms of use</a><a href="${routeHref('cookies')}" data-nav="cookies">Cookie policy</a><button type="button" data-cookie-manage>Cookie preferences</button><a href="${routeHref('disclaimer')}" data-nav="disclaimer">Travel disclaimer</a><a href="${routeHref('community-guidelines')}" data-nav="community-guidelines">Community rules</a><a href="${routeHref('report')}" data-nav="report">Report content</a></div>
    </div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Roamwise · Independent travel guide</span><span>Legal drafts require operator details and lawyer review before public launch.</span></div></footer>`;
  }

  const destinationArticles = {
    albania:'Berat Castle', andorra:'Grandvalira', austria:'Schönbrunn Palace', belgium:'Grand Place',
    'bosnia-and-herzegovina':'Stari Most', bulgaria:'Rila Monastery', croatia:'Dubrovnik',
    czechia:'Charles Bridge', denmark:'Nyhavn', estonia:'Tallinn Old Town', finland:'Helsinki Cathedral',
    france:'Eiffel Tower', germany:'Neuschwanstein Castle', greece:'Acropolis of Athens',
    hungary:'Hungarian Parliament Building', iceland:'Kirkjufell', ireland:'Cliffs of Moher',
    italy:'Colosseum', latvia:'House of the Black Heads', lithuania:'Trakai Island Castle',
    malta:'Valletta', montenegro:'Bay of Kotor', netherlands:'Kinderdijk',
    'north-macedonia':'Church of St. John at Kaneo', norway:'Geirangerfjord', poland:'Wawel Castle',
    portugal:'Belém Tower', romania:'Bran Castle', serbia:'Belgrade Fortress',
    slovakia:'Bratislava Castle', slovenia:'Lake Bled', spain:'Sagrada Família 2026 completed exterior towers no construction crane',
    sweden:'Gamla stan', switzerland:'Matterhorn', 'united-kingdom':'Tower Bridge',
    turkey:'Hagia Sophia', turkiye:'Hagia Sophia', 'türkiye':'Hagia Sophia',
    algeria:'Casbah of Algiers', egypt:'Great Pyramid of Giza', libya:'Leptis Magna',
    mauritania:'Richat Structure', morocco:'Colourful blue alleyway in Chefchaouen', tunisia:'Amphitheatre of El Jem'
  };
  const destinationImageCache = new Map();
  const featuredPhotoFiles = {
    morocco: 'File:Blue alley in Chfchaouen.jpg',
    spain: 'File:Sagrada Familia, December 2025, Day.jpg'
  };
  function destinationPhoto(guide) {
    const ids = {spain:'photo-1539037116277-4db20889f2d4', portugal:'photo-1555881400-74d7acaacd8b',
      morocco:'photo-1539020140153-e479b8c22e70', malta:'photo-1514222134-b57cbb8ce073',
      italy:'photo-1516483638261-f4dbaf036963', france:'photo-1502602898657-3e91760cbb34',
      croatia:'photo-1555990793-da11153b2473'};
    const id = ids[guide.slug] || 'photo-1500530855697-b586d89ba3ee';
    return 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=1200&q=85';
  }
  function normalizedGuideSlug(guide) {
    return String(guide && guide.slug || '').toLowerCase().normalize('NFD')
      .replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  }
  async function resolveDestinationPhoto(guide) {
    const slug = normalizedGuideSlug(guide);
    const landmark = destinationArticles[slug] || destinationArticles[String(guide && guide.slug || '').toLowerCase()];
    if (!guide || !slug || !landmark) return null;
    if (destinationImageCache.has(slug)) return destinationImageCache.get(slug);
    const task = (async () => {
      const clean = value => value ? String(value.value || '').replace(/<[^>]*>/g,' ')
        .replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').trim() : '';
      const featuredTitle = featuredPhotoFiles[slug];
      if (featuredTitle) {
        try {
          const params = new URLSearchParams({action:'query',format:'json',origin:'*',prop:'imageinfo',titles:featuredTitle,iiprop:'url|extmetadata',iiurlwidth:'1600'});
          const response = await fetch('https://commons.wikimedia.org/w/api.php?' + params.toString());
          if (response.ok) {
            const result = await response.json();
            const page = Object.values(result.query && result.query.pages || {}).find(item => item.imageinfo && item.imageinfo[0] && item.imageinfo[0].thumburl && item.imageinfo[0].descriptionurl);
            if (page) {
              const info = page.imageinfo[0], meta = info.extmetadata || {};
              return {url:info.thumburl,pageUrl:info.descriptionurl,author:clean(meta.Artist)||clean(meta.Credit)||'Wikimedia Commons contributor',license:clean(meta.LicenseShortName)||'See file page for licence',subject:landmark};
            }
          }
        } catch (error) {
          console.warn('[Roamwise] Featured Commons photo lookup failed for ' + (guide.country || slug), error);
        }
      }
      const searches = [landmark, landmark + ' ' + (guide.country || '')];
      for (const searchTerm of searches) {
        try {
          const params = new URLSearchParams({
            action:'query', format:'json', origin:'*',
            generator:'search', gsrsearch:'filetype:bitmap "' + searchTerm + '"',
            gsrnamespace:'6', gsrlimit:'10',
            prop:'imageinfo', iiprop:'url|extmetadata', iiurlwidth:'1200'
          });
          const response = await fetch('https://commons.wikimedia.org/w/api.php?' + params.toString());
          if (!response.ok) continue;
          const result = await response.json();
          const pages = Object.values(result.query && result.query.pages || {});
          const page = pages.find(item => item.imageinfo && item.imageinfo[0] &&
            item.imageinfo[0].thumburl && item.imageinfo[0].descriptionurl);
          if (!page) continue;
          const info = page.imageinfo[0];
          const meta = info.extmetadata || {};
          return {
            url:info.thumburl, pageUrl:info.descriptionurl,
            author:clean(meta.Artist)||clean(meta.Credit)||'Wikimedia Commons contributor',
            license:clean(meta.LicenseShortName)||'See file page for licence',
            subject:landmark
          };
        } catch (error) {
          console.warn('[Roamwise] Commons photo search failed for ' + (guide.country || slug), error);
        }
      }
      console.warn('[Roamwise] No landmark photo found for ' + (guide.country || slug));
      return null;
    })();
    destinationImageCache.set(slug,task);
    return task;
  }
  function applyDestinationPhotos() {
    (state.guides || []).forEach(guide => resolveDestinationPhoto(guide).then(photo => {
      if (!photo) return;
      document.querySelectorAll('[data-guide-photo="' + CSS.escape(guide.slug) + '"]').forEach(node => {
        node.style.setProperty('--guide-photo',"url('" + photo.url.replace(/'/g,'%27') + "')");
        node.title = photo.subject + ' — ' + photo.author + ' (' + photo.license + '). Wikimedia Commons source.';
      });
      document.querySelectorAll('[data-guide-credit="' + CSS.escape(guide.slug) + '"]').forEach(node => {
        node.href=photo.pageUrl; node.textContent='Photo: ' + photo.author + ' · ' + photo.license; node.hidden=false;
      });
    }));
  }

  function card(guide) {
    const photo = destinationPhoto(guide);
    return `<button class="guide-card rw-photo-card" data-guide="${escapeHtml(guide.slug)}" aria-label="Open ${escapeHtml(guide.country)} guide" style="--guide-photo:url('${photo}')" data-guide-photo="${escapeHtml(guide.slug)}">
      <span class="rw-card-image" role="img" aria-label="${escapeHtml(guide.country)} destination photograph"></span>
      <span class="rw-card-shade"></span>
      <span class="guide-card-top"><span class="flag">${escapeHtml(guide.flag)}</span><span class="region-pill">${escapeHtml(guide.region)}</span></span>
      <span class="rw-card-content"><h3>${escapeHtml(guide.country)}</h3><span class="guide-meta">Capital · ${escapeHtml(guide.capital)} &nbsp;·&nbsp; ${escapeHtml(guide.currency)}</span>
      <span class="rw-card-summary">${escapeHtml(guide.summary)}</span>
      <span class="guide-card-foot"><span>${escapeHtml(guide.budgetLevel)} budget feel</span><span class="arrow">Explore ↗</span></span></span>
    </button>`;
  }

  function mapArtwork() {
    return `<svg viewBox="0 0 360 170" fill="none" aria-hidden="true"><path d="M16 123 C48 109 43 48 102 58 S142 136 185 102 S238 30 277 57 S305 133 344 36" stroke="#356f59" stroke-width="3" stroke-dasharray="6 7" stroke-linecap="round"/><path d="M16 123 C48 109 43 48 102 58 S142 136 185 102 S238 30 277 57 S305 133 344 36" stroke="#f7fff0" stroke-width="1" stroke-dasharray="2 10"/><g fill="#f7fff0" stroke="#245c49" stroke-width="3"><circle cx="16" cy="123" r="7"/><circle cx="102" cy="58" r="7"/><circle cx="185" cy="102" r="7"/><circle cx="277" cy="57" r="7"/><circle cx="344" cy="36" r="7"/></g><g fill="#245c49"><circle cx="102" cy="58" r="2"/><circle cx="185" cy="102" r="2"/><circle cx="277" cy="57" r="2"/></g></svg>`;
  }

  function homePage() {
    const picks = ['spain', 'portugal', 'morocco', 'albania', 'malta', 'italy'].map(slug => state.guides.find(g => g.slug === slug)).filter(Boolean);
    return `<section class="hero"><div class="hero-inner"><div>
      <span class="eyebrow">A smarter way to see the world</span>
      <h1>Go further.<br><em>Spend less.</em></h1>
      <p class="hero-copy">Real-world country guides for curious backpackers. Discover routes, local food, low-cost transport and practical tips across Europe and North Africa.</p>
      <div class="hero-actions"><button class="btn btn-primary" data-nav="guides">Explore country guides ↗</button><button class="btn btn-light" data-action="signup">Create a free account</button></div>
    </div><div class="hero-art rw-hero-photo" role="img" aria-label="Scenic European coastal travel destination"><div class="rw-hero-photo-caption"><span>THE WORLD, WITHIN REACH</span><strong>Find your own way.</strong><small>Independent guides. Better journeys.</small></div><div class="stamp">Travel<br>lighter<br>✦</div></div></div></section>
    <div class="trust-row"><div class="trust-inner"><div class="trust-item"><span class="trust-icon">⌁</span>Independent country guides</div><div class="trust-item"><span class="trust-icon">€</span>Budget-first advice</div><div class="trust-item"><span class="trust-icon">↗</span>Practical transport tips</div><div class="trust-item"><span class="trust-icon">♡</span>Community supported</div></div></div>
    <section class="section"><div class="container"><div class="section-heading"><div><span class="section-kicker">Start somewhere</span><h2>Go where your budget takes you.</h2></div><p>Browse practical starting points for your next trip. Every guide helps you think about where to go, how to move around and where you can save.</p></div><div class="guide-grid">${picks.map(card).join('')}</div><div class="center-action"><button class="btn btn-ghost" data-nav="guides">See all ${state.guides.length} country guides →</button></div></div></section>
    <section class="section feature-band"><div class="container feature-layout"><div class="feature-visual"><div class="feature-path">${mapArtwork()}</div><div class="feature-note"><strong>Plan smart.</strong><small>Keep more of your travel fund for the moments that matter.</small></div></div><div class="feature-copy"><span class="section-kicker">The Roamwise method</span><h2>Less tourist trap.<br>More real travel.</h2><p>Good backpacking is not about cutting every corner. It is about knowing which costs are worth it, using local transport, staying flexible and spending with intention.</p><div class="feature-list"><div><span class="check">✓</span>Public transport before taxis</div><div><span class="check">✓</span>Local food and market finds</div><div><span class="check">✓</span>Free walks and natural sights</div><div><span class="check">✓</span>Checklists before you go</div></div></div></div></section>
    <section class="section"><div class="container"><div class="support-banner"><div><h2>Help keep the guides independent.</h2><p>Roamwise is built for travellers, not sponsored itineraries. Optional donations and supporter memberships help maintain the guides and platform.</p></div><button class="btn" data-action="donate">Support Roamwise ↗</button></div></div></section>`;
  }

  function guidesPage() {
    const results = state.guides.filter(g => (state.region === 'All regions' || g.region === state.region) &&
      (!state.search || `${g.country} ${g.capital} ${g.summary}`.toLowerCase().includes(state.search.toLowerCase())));
    return `<section class="page-hero"><div class="container"><span class="section-kicker">The country library</span><h1 class="page-title">Your next country is out there.</h1><p>Use the guides to sketch a route, understand local transport and find practical ways to travel for less. Always verify entry rules and current conditions before you book.</p></div></section>
      <section class="section-tight"><div class="container"><div class="filters"><input class="field" id="guide-search" type="search" placeholder="Search a country, city or idea…" value="${escapeHtml(state.search)}"><select class="select-field" id="guide-region"><option ${state.region === 'All regions' ? 'selected' : ''}>All regions</option><option ${state.region === 'Europe' ? 'selected' : ''}>Europe</option><option ${state.region === 'North Africa' ? 'selected' : ''}>North Africa</option><option ${state.region === 'Europe & Asia' ? 'selected' : ''}>Europe & Asia</option></select><span class="result-count">${results.length} guides</span></div>
      ${results.length ? `<div class="guide-grid">${results.map(card).join('')}</div>` : `<div class="empty-state"><strong>No countries found.</strong><p>Try a different search or region filter.</p><button class="btn btn-light btn-sm" data-action="clear-filters">Clear filters</button></div>`}</div></section>`;
  }

  function guidePage() {
    const guide = state.guides.find(g => g.slug === state.slug);
    if (!guide) return `<section class="section"><div class="container"><div class="empty-state"><h2>Guide not found</h2><button class="btn btn-primary" data-nav="guides">Back to guides</button></div></div></section>`;
    const official = safeUrl(guide.officialUrl); const advisory = safeUrl(guide.advisoryUrl);
    return `<section class="detail-hero rw-detail-photo" style="--guide-photo:url('${destinationPhoto(guide)}')" data-guide-photo="${escapeHtml(guide.slug)}"><div class="rw-detail-overlay"></div><div class="container rw-detail-content"><div class="detail-top"><button class="back-link" data-nav="guides">← All country guides</button></div><span class="flag">${escapeHtml(guide.flag)}</span><h1>${escapeHtml(guide.country)}</h1><p>${escapeHtml(guide.summary)}</p><div class="detail-meta"><span>Capital · ${escapeHtml(guide.capital)}</span><span>${escapeHtml(guide.currency)}</span><span>${escapeHtml(guide.languages)}</span><span>Budget feel · ${escapeHtml(guide.budgetLevel)}</span></div><a class="rw-photo-credit" data-guide-credit="${escapeHtml(guide.slug)}" target="_blank" rel="noopener noreferrer" hidden></a></div></section>
      <section class="section-tight"><div class="container"><div class="detail-layout"><div><article class="detail-section"><h2>Places worth building around</h2><ul>${(guide.highlights || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></article><article class="detail-section"><h2>Getting around without overspending</h2><p>${escapeHtml(guide.transport)}</p></article><article class="detail-section"><h2>Eat well for less</h2><p>${escapeHtml(guide.food)}</p></article><article class="detail-section"><h2>Frugal traveller playbook</h2><ul>${(guide.frugalTips || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></article><article class="detail-section"><h2>When to go</h2><p>${escapeHtml(guide.bestSeason)}</p></article><article class="detail-section"><h2>Safety and local checks</h2><p>${escapeHtml(guide.safety)}</p></article></div>
      <aside class="detail-sidebar"><h3>Before you book</h3>${official ? `<a href="${escapeHtml(official)}" target="_blank" rel="noopener">Tourism information ↗</a>` : ''}${advisory ? `<a href="${escapeHtml(advisory)}" target="_blank" rel="noopener">Government travel advice ↗</a>` : '<a href="https://www.gov.uk/foreign-travel-advice" target="_blank" rel="noopener">Government travel advice ↗</a>'}<a href="https://europa.eu/youreurope/citizens/travel/entry-exit/non-eu-nationals/" target="_blank" rel="noopener">EU entry and document guidance ↗</a><hr class="soft"><strong class="tiny-strong">Guide edition: 23 Dec 2026</strong><p class="disclaimer">This is a planning overview, not live pricing, a visa determination or a safety guarantee. Entry rules depend on your passport and circumstances. Check your own government's advice, official immigration sources, transport operators and local alerts immediately before travel.</p><button class="btn btn-primary full-width btn-spaced-top" data-plan-country="${escapeHtml(guide.slug)}">Plan a trip here ↗</button><button class="btn btn-light full-width btn-spaced-top" data-nav="guides">Explore another country</button></aside></div>${regionalRoutePreview(guide)}${costOfLivingPanel(guide.slug)}</div></section>`;
  }


  function leaderboardPage(){return `<section class="page-hero"><div class="container"><span class="section-kicker">Community recognition</span><h1 class="page-title">The Roamwise leaderboard.</h1><p>Recognise useful route reviews and the travellers who help others plan with confidence.</p></div></section><section class="section"><div class="container"><div id="leaderboard-content"><div class="loader">Loading traveller rankings…</div></div></div></section>`;}
  function routeReviewsPage(){const route=state.reviewRoute||routeMetaFromKey(state.slug);return `<section class="page-hero"><div class="container"><button class="back-link" data-nav="guides">← Country guides</button><span class="section-kicker">Route community reviews · ${escapeHtml(route.country||'Destination')}</span><h1 class="page-title">${escapeHtml(route.routeName||'Backpacking route')}</h1><p>${escapeHtml(route.stops||'Share your experience of this regional route.')}</p><div class="detail-meta"><span>${escapeHtml(route.region||'Regional route')}</span><span>${escapeHtml(route.days||'Community-reviewed route')}</span></div></div></section><section class="section"><div class="container" id="route-reviews-content"><div class="loader">Loading route reviews…</div></div></section>`;}
  function reviewStars(value){const n=Math.max(0,Math.min(5,Math.round(Number(value)||0)));return `<span class="rw-stars" aria-label="${n} out of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5-n)}</span>`;}
  function avatarPickerModal(){const categories=['All','Landmarks','Animals','Travel'];const list=AVATAR_CATALOG.filter(a=>state.avatarCategory==='All'||a.category===state.avatarCategory);return `<div class="modal-backdrop" data-action="backdrop"><section class="modal wide rw-avatar-modal" role="dialog" aria-modal="true" aria-labelledby="avatar-picker-title"><div class="modal-top"><div><h2 id="avatar-picker-title">Choose your Roamwise avatar</h2><p>100 original travel-inspired avatars. You can change yours later.</p></div><button class="close-btn" data-action="close" aria-label="Close">×</button></div><div class="rw-avatar-categories">${categories.map(c=>`<button class="${state.avatarCategory===c?'active':''}" data-avatar-category="${c}">${c} ${c==='All'?'(100)':''}</button>`).join('')}</div><div class="rw-avatar-grid">${list.map(a=>`<button class="rw-avatar-choice ${state.user?.avatarId===a.id?'selected':''}" type="button" data-avatar-select="${a.id}" aria-label="Choose ${escapeHtml(a.name)}" title="${escapeHtml(a.name)}">${avatarHtml(a.id,58)}<small>${escapeHtml(a.name)}</small></button>`).join('')}</div><p class="form-hint">Your avatar is shown next to your public community contributions. Do not use it to impersonate another person or organisation.</p></section></div>`;}
  function reviewCardsHtml(reviews){return reviews.length?`<div class="rw-review-list">${reviews.map(r=>`<article class="rw-review-card"><div class="rw-review-avatar">${avatarHtml(r.user?.avatarId,48)}</div><div class="rw-review-main"><div class="rw-review-head"><strong>${escapeHtml(r.user?.name||'Community member')}</strong><span class="rw-level-tag">${escapeHtml((r.authorLevel||pointsLevel((Number(r.reviewCount)||0)*10+(Number(r.helpfulCount)||0)*2)))}</span><span class="rw-review-date">${date(r.createdAt)}</span></div><div>${reviewStars(r.rating)} <strong>${Number(r.rating).toFixed(1)} / 5</strong></div><p>${escapeHtml(r.comment||'Rating submitted without a written comment.')}</p><div class="rw-review-actions"><span class="small-note">${Number(r.helpfulCount||0)} found this helpful</span>${state.user?.emailVerified&&state.user.id!==r.user?.id?`<button class="btn btn-light btn-sm" data-helpful-review="${escapeHtml(r.id)}">👍 Helpful</button>`:''}</div></div></article>`).join('')}</div>`:'<div class="empty-state"><strong>No published reviews yet.</strong><p>Be the first to share a useful experience of this route.</p></div>';}
  async function loadRouteReviews(key){const target=document.getElementById('route-reviews-content');if(!target||!key)return;const route=state.reviewRoute||routeMetaFromKey(key);target.innerHTML='<div class="loader">Loading route reviews…</div>';try{const data=await api(`/api/community/routes/${encodeURIComponent(key)}/reviews`);state.routeReviewData=data;const own=data.ownReview;const userCanReview=Boolean(state.user?.emailVerified);target.innerHTML=`<div class="rw-review-layout"><div><div class="panel rw-review-summary"><div><span class="section-kicker">Community rating</span><div class="rw-average">${data.reviewCount?Number(data.averageRating).toFixed(1):'—'} <span>★</span></div><div>${reviewStars(data.averageRating)} <span class="small-note">${data.reviewCount} ${data.reviewCount===1?'review':'reviews'}</span></div></div><div class="rw-review-summary-copy"><h2>Traveller feedback</h2><p>Only published reviews are shown here. Each signed-in member may submit one review per route; editing a review sends it back through moderation.</p></div></div>${reviewCardsHtml(data.reviews||[])}</div><aside class="panel rw-review-form-panel"><span class="section-kicker">Your experience</span><h2>${own?'Edit your review':'Rate this route'}</h2>${!state.user?`<p>Sign in to leave one review for this route.</p><button class="btn btn-primary" data-action="signin">Sign in</button>`:!userCanReview?`<div class="notice warning">Verify your email address before posting a review or voting on helpful reviews.</div>`:own?.status==='HIDDEN'?`<div class="notice warning">Your review is hidden and cannot be edited. Contact the moderation team if you think this was a mistake.</div>`:`<form id="route-review-form" class="modal-form"><input type="hidden" name="routeName" value="${escapeHtml(route.routeName)}"><input type="hidden" name="region" value="${escapeHtml(route.region)}"><div class="form-field"><label>Your rating</label><div class="rw-star-picker" role="radiogroup" aria-label="Choose one to five stars">${[1,2,3,4,5].map(n=>`<button type="button" class="rw-star-option" data-star-value="${n}" role="radio" aria-checked="${(own?.rating||state.reviewRating)===n}" aria-label="${n} out of 5 stars"><span aria-hidden="true" style="color:${n<=(own?.rating||state.reviewRating)?'#e6a824':'#c5cfc4'}">${n<=(own?.rating||state.reviewRating)?'★':'☆'}</span></button>`).join('')}</div><input type="hidden" name="rating" value="${own?.rating||state.reviewRating}"></div><div class="form-field"><label for="route-review-comment">Short comment (optional)</label><textarea class="text-field" id="route-review-comment" name="comment" maxlength="280" rows="4" placeholder="What should another backpacker know?">${escapeHtml(own?.comment||'')}</textarea><small>Maximum 280 characters. Please share honest, first-hand experience and avoid personal information.</small></div><button class="btn btn-primary" type="submit">${own?'Submit edit for review':'Submit route review'}</button>${own?`<p class="form-hint">Current status: ${escapeHtml(own.status)}. Your previous public review is not counted while this edit is pending.</p>`:'<p class="form-hint">If approved, your display name, selected avatar, star rating and comment are visible publicly on this route page. One review per route. New reviews are moderated; only published reviews count toward your rank.</p>'}</form>`}</aside></div>`;}catch(error){target.innerHTML=`<div class="notice warning">${escapeHtml(error.message)}</div>`;}}
  async function loadLeaderboard(){const target=document.getElementById('leaderboard-content');if(!target)return;target.innerHTML='<div class="loader">Calculating community rankings…</div>';try{const data=await api('/api/community/leaderboard');state.leaderboardData=data;const entries=data.leaderboard||[];target.innerHTML=`<div class="rw-rank-layout"><div class="panel"><div class="admin-toolbar"><div><h2>Top backpackers</h2><p>Ranked by approved, helpful community contributions.</p></div><span class="region-pill">${entries.length} ranked members</span></div>${entries.length?`<div class="rw-leaderboard">${entries.map((u,i)=>`<div class="rw-leader-row ${state.user?.id===u.id?'is-you':''}"><span class="rw-rank-number">${u.rank}</span>${avatarHtml(u.avatarId,50)}<div class="rw-leader-info"><strong>${escapeHtml(u.name)} ${state.user?.id===u.id?'<small>(you)</small>':''}</strong><small>${escapeHtml(u.level)} · ${u.reviewCount} published reviews · ${u.helpfulCount} helpful votes</small></div><strong class="rw-points">${u.points.toLocaleString()} pts</strong></div>`).join('')}</div>`:'<div class="empty-state">No ranked members yet. Publish the first route review to get started.</div>'}</div><aside class="panel"><span class="section-kicker">How ranking works</span><h2>Earn trust, not points for payments.</h2><div class="rw-score-rules"><div><strong>+10 points</strong><span>For each moderator-approved route review.</span></div><div><strong>+2 points</strong><span>For every unique helpful vote your published review receives.</span></div><div><strong>0 points</strong><span>Supporter payments, pending reviews and self-votes never increase rank.</span></div></div><p class="form-hint">One review per member per route. A moderator may hide a review, and its points are then removed. Rankings are community reputation signals, not proof of travel or professional expertise.</p>${state.user?`<button class="btn btn-primary full-width" data-nav="account">View my profile & rank</button>`:`<button class="btn btn-primary full-width" data-action="signup">Join the community</button>`}</aside></div>`;}catch(e){target.innerHTML=`<div class="notice warning">${escapeHtml(e.message)}</div>`;}}
  function supportPage() {
    const full = userHasFullAccess();
    return `<section class="page-hero"><div class="container"><span class="section-kicker">Community powered</span><h1 class="page-title">Back better backpacking.</h1><p>Keep independent country guides, regional route research and practical trip-budget tools available to a wider community.</p></div></section>
    <section class="section"><div class="container support-container"><div class="panel"><span class="supporter-badge">12-month supporter access</span><h2>Unlock the complete Roamwise planner</h2><p>A one-time Supporter Pass purchase between €50 and €100 unlocks full access for 12 months after successful payment verification.</p>${state.paymentsEnabled ? `<div class="metric-grid three-column-grid"><div class="metric-card"><small>Supporter Pass</small><strong>€50</strong><span>12 months full access</span><button class="btn btn-primary btn-sm btn-spaced-top" data-supporter-amount="5000">Choose €50</button></div><div class="metric-card"><small>Popular price</small><strong>€75</strong><span>12 months full access</span><button class="btn btn-primary btn-sm btn-spaced-top" data-supporter-amount="7500">Choose €75</button></div><div class="metric-card"><small>Back the project</small><strong>€100</strong><span>12 months full access</span><button class="btn btn-primary btn-sm btn-spaced-top" data-supporter-amount="10000">Choose €100</button></div></div>` : `<div class="notice warning">Supporter Pass checkout is not enabled yet. The administrator must configure Stripe and its signed webhook before payments can be accepted.</div>`}${full ? `<div class="notice success spaced-top">Your account currently has full supporter access${state.user.supporterAccessUntil ? ` until ${date(state.user.supporterAccessUntil)}` : ' through administrator or active membership status'}.</div>` : ''}<div class="source-note">Because a contribution unlocks a defined service benefit, the live offer may legally be treated as a paid membership or digital service rather than a charitable or tax-deductible donation. Confirm the wording, consumer terms, VAT and refund treatment for the platform's operating country before launch.</div></div>
    <div class="panel"><h2>Prefer to give without unlocking features?</h2><p>Ordinary optional donations can support maintenance without granting the Supporter Pass benefits.</p>${state.paypalDonationsEnabled || state.paymentsEnabled ? donationForm('support') : `<div class="notice warning">Online donations are not enabled yet. Configure PayPal API credentials or Stripe checkout before contributions can be accepted.</div>`}</div><div class="small-note">Donations are confirmed server-side. PayPal handles PayPal payments; Stripe remains available for other checkout options.</div></div></section>`;
  }

  function donationForm(context = 'modal') {
    return `<form class="modal-form" id="donation-form" data-context="${context}"><div class="donation-options">${[500, 1000, 2000].map(amount => `<button type="button" class="donation-choice ${state.selectedDonation === amount ? 'selected' : ''}" data-donation-amount="${amount}">€${(amount / 100).toFixed(0)}</button>`).join('')}</div><div class="form-field"><label for="donation-custom">Or enter another amount (€)</label><input class="field" id="donation-custom" name="custom" type="number" min="3" max="10000" step="0.01" placeholder="Minimum €3"></div><button class="btn btn-primary" type="submit" ${state.paypalDonationsEnabled || state.paymentsEnabled ? '' : 'disabled'}>Continue to ${state.paypalDonationsEnabled ? 'PayPal' : 'secure checkout'} ↗</button><p class="small-note">A standard donation does not unlock supporter-only planner tools. ${state.paypalDonationsEnabled ? 'Payment is completed securely on PayPal.' : 'Payment is handled by Stripe.'}</p></form>`;
  }

  function accountPage() {
    const user = state.user;
    if (!user) return `<section class="section"><div class="container"><div class="empty-state"><h2>Sign in to your account</h2><p>Your profile and contribution history live here.</p><button class="btn btn-primary" data-action="signin">Sign in</button></div></div></section>`;
    return `<section class="page-hero"><div class="container"><span class="section-kicker">Your travel account</span><h1 class="page-title">Good to have you here, ${escapeHtml(user.name.split(' ')[0])}.</h1><p>Manage your account, check your supporter status and view your payment history.</p></div></section>
      <section class="section-tight"><div class="container account-layout"><aside class="account-sidebar"><div class="account-avatar-wrap">${avatarHtml(user.avatarId,72)}<button class="btn btn-light btn-sm" type="button" data-action="choose-avatar">Choose avatar</button></div><div><strong>${escapeHtml(user.name)}</strong><small>${escapeHtml(user.email)}</small></div><div class="account-nav"><button class="${state.accountTab === 'profile' ? 'active' : ''}" data-account-tab="profile">Profile</button><button class="${state.accountTab === 'payments' ? 'active' : ''}" data-account-tab="payments">Payments</button><button class="${state.accountTab === 'supporter' ? 'active' : ''}" data-account-tab="supporter">Membership</button><button class="${state.accountTab === 'reputation' ? 'active' : ''}" data-account-tab="reputation">My reviews & rank</button>${user.role === 'ADMIN' ? '<button data-nav="admin">Admin console</button>' : ''}</div></aside><div id="account-content"><div class="loader">Loading your account…</div></div></div></section>`;
  }

  function adminPage() {
    if (!state.user || state.user.role !== 'ADMIN') return `<section class="section"><div class="container"><div class="empty-state"><h2>Administrator access only</h2><button class="btn btn-primary" data-action="signin">Sign in</button></div></div></section>`;
    const tabs = [['overview','Overview'],['users','Members'],['payments','Payments'],['guides','Guides'],['costs','Cost of Living'],['community','Community'],['audit','Audit log']];
    return `<section class="page-hero"><div class="container"><span class="section-kicker">Private control room</span><h1 class="page-title">Roamwise admin.</h1><p>Manage the community and editorial library. Payment records are populated only after Stripe webhooks are delivered successfully.</p></div></section><section class="section-tight"><div class="container"><div class="admin-tabs">${tabs.map(([id,label]) => `<button class="${state.adminTab === id ? 'active' : ''}" data-admin-tab="${id}">${label}</button>`).join('')}</div><div id="admin-content"><div class="loader">Loading administrator data…</div></div></div></section>`;
  }

  function renderModal() {
    if (!state.modal) return '';
    if (state.modal.type === 'avatar-picker') return avatarPickerModal();
    if (state.modal.type === 'auth') {
      const mode = state.modal.mode;
      if (mode === 'forgot') return `<div class="modal-backdrop" data-action="backdrop"><section class="modal" role="dialog" aria-modal="true"><div class="modal-top"><div><h2>Reset your password</h2><p>We'll send a reset link if the account exists.</p></div><button class="close-btn" data-action="close">×</button></div><form class="modal-form" id="forgot-form"><div class="form-field"><label>Email address</label><input class="field" name="email" type="email" required autocomplete="email"></div><button class="btn btn-primary" type="submit">Send reset link</button></form></section></div>`;
      if (mode === 'reset') return `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true"><div class="modal-top"><div><h2>Choose a new password</h2><p>Use at least 12 characters. This reset link expires after one hour.</p></div></div><form class="modal-form" id="reset-form"><div class="form-field"><label>New password</label><input class="field" name="password" type="password" minlength="12" maxlength="128" required autocomplete="new-password"></div><button class="btn btn-primary" type="submit">Update password</button></form></section></div>`;
      const signup = mode === 'signup';
      return `<div class="modal-backdrop" data-action="backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><div class="modal-top"><div><h2 id="auth-title">${signup ? 'Join the journey.' : 'Welcome back.'}</h2><p>${signup ? 'Create a free account to manage your Roamwise profile.' : 'Sign in to see your account and contributions.'}</p></div><button class="close-btn" data-action="close" aria-label="Close">×</button></div><form class="modal-form" id="auth-form" data-mode="${signup ? 'signup' : 'signin'}">${signup ? `<div class="form-field"><label>Your name</label><input class="field" name="name" minlength="2" maxlength="80" required autocomplete="name"></div>` : ''}<div class="form-field"><label>Email address</label><input class="field" name="email" type="email" required autocomplete="email"></div><div class="form-field"><label>Password</label><input class="field" name="password" type="password" ${signup ? 'minlength="12" maxlength="128"' : ''} required autocomplete="${signup ? 'new-password' : 'current-password'}">${signup ? '<small>At least 12 characters. A unique passphrase is recommended.</small>' : ''}</div><button class="btn btn-primary" type="submit">${signup ? 'Create account' : 'Sign in'} ↗</button></form><div class="modal-links"><button class="link-btn" data-auth-mode="${signup ? 'signin' : 'signup'}">${signup ? 'Already a member? Sign in' : 'Create a free account'}</button>${signup ? '' : '<button class="link-btn" data-auth-mode="forgot">Forgot password?</button>'}</div></section></div>`;
    }
    if (state.modal.type === 'new-topic') return `<div class="modal-backdrop" data-action="backdrop"><section class="modal wide" role="dialog" aria-modal="true" aria-labelledby="new-topic-title"><div class="modal-top"><div><h2 id="new-topic-title">Start a discussion</h2><p>Share a useful, respectful backpacking experience. New topics are reviewed before publication.</p></div><button class="close-btn" data-action="close" aria-label="Close">×</button></div><form id="topic-form" class="modal-form"><div class="form-field"><label for="topic-title">Title</label><input class="field" id="topic-title" name="title" minlength="8" maxlength="120" required></div><div class="form-field"><label for="topic-category">Category</label><select class="select-field" id="topic-category" name="category"><option>Routes & transport</option><option>Food & budgeting</option><option>Accommodation</option><option>Packing & gear</option><option>Safety & practicalities</option><option>Other</option></select></div><div class="form-field"><label for="topic-body">Your experience</label><textarea class="text-field" id="topic-body" name="body" rows="7" minlength="30" maxlength="10000" required></textarea></div><div class="honeypot" aria-hidden="true"><label>Leave empty<input name="website" tabindex="-1" autocomplete="off"></label></div>${captchaPreview()}<button class="btn btn-primary" type="submit" ${state.turnstileSiteKey?'':'disabled'}>Submit for review</button></form></section></div>`;
    if (state.modal.type === 'donate') return `<div class="modal-backdrop" data-action="backdrop"><section class="modal" role="dialog" aria-modal="true"><div class="modal-top"><div><h2>Fuel the next adventure.</h2><p>Your optional donation supports guide research, updates and hosting.</p></div><button class="close-btn" data-action="close">×</button></div>${state.paypalDonationsEnabled || state.paymentsEnabled ? donationForm('modal') : '<div class="notice warning">Secure checkout is not configured yet. Please check back later.</div>'}</section></div>`;
    if (state.modal.type === 'edit-guide') {
      const g = state.modal.guide || {};
      const val = (key) => escapeHtml(g[key] || '');
      return `<div class="modal-backdrop"><section class="modal wide" role="dialog" aria-modal="true"><div class="modal-top"><div><h2>${g.id ? 'Edit country guide' : 'Add country guide'}</h2><p>Keep travel, safety and official source links current. Use one bullet per line for lists.</p></div><button class="close-btn" data-action="close">×</button></div><form id="guide-form" class="modal-form"><div class="form-grid">
        <div class="form-field"><label>Country</label><input class="field" name="country" value="${val('country')}" required></div><div class="form-field"><label>URL slug (lowercase-hyphenated)</label><input class="field" name="slug" value="${val('slug')}" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" ${g.id ? 'readonly' : ''}></div>
        <div class="form-field"><label>Region</label><select class="select-field" name="region"><option ${g.region === 'Europe' ? 'selected' : ''}>Europe</option><option ${g.region === 'North Africa' ? 'selected' : ''}>North Africa</option><option ${g.region === 'Europe & Asia' ? 'selected' : ''}>Europe & Asia</option></select></div><div class="form-field"><label>Flag emoji</label><input class="field" name="flag" value="${val('flag')}" maxlength="12"></div>
        <div class="form-field"><label>Capital</label><input class="field" name="capital" value="${val('capital')}" required></div><div class="form-field"><label>Currency</label><input class="field" name="currency" value="${val('currency')}" required></div>
        <div class="form-field"><label>Languages</label><input class="field" name="languages" value="${val('languages')}" required></div><div class="form-field"><label>Budget feel</label><input class="field" name="budgetLevel" value="${val('budgetLevel')}" placeholder="Low / Medium / High" required></div>
        <div class="form-field full"><label>Summary</label><textarea class="text-field" name="summary" rows="3" required>${val('summary')}</textarea></div>
        <div class="form-field"><label>Highlights (one per line)</label><textarea class="text-field" name="highlights" rows="4" required>${escapeHtml((g.highlights || []).join('\n'))}</textarea></div><div class="form-field"><label>Frugal tips (one per line)</label><textarea class="text-field" name="frugalTips" rows="4" required>${escapeHtml((g.frugalTips || []).join('\n'))}</textarea></div>
        <div class="form-field full"><label>Getting around</label><textarea class="text-field" name="transport" rows="3" required>${val('transport')}</textarea></div><div class="form-field full"><label>Food and groceries</label><textarea class="text-field" name="food" rows="2" required>${val('food')}</textarea></div><div class="form-field full"><label>Best season</label><textarea class="text-field" name="bestSeason" rows="2" required>${val('bestSeason')}</textarea></div><div class="form-field full"><label>Safety / current checks</label><textarea class="text-field" name="safety" rows="3" required>${val('safety')}</textarea></div>
        <div class="form-field"><label>Official tourism URL</label><input class="field" name="officialUrl" type="url" value="${val('officialUrl')}"></div><div class="form-field"><label>Government travel advice URL</label><input class="field" name="advisoryUrl" type="url" value="${val('advisoryUrl')}"></div>
        <div class="form-field full"><label><input type="checkbox" name="published" ${g.published === false ? '' : 'checked'}> Published on the public website</label></div>
      </div><div class="form-actions"><button type="button" class="btn btn-light" data-action="close">Cancel</button><button class="btn btn-primary" type="submit">Save guide</button></div></form></section></div>`;
    }
    return '';
  }

  function captchaPreview(){if(!state.turnstileSiteKey)return `<div class="notice warning">This form is temporarily unavailable until the operator configures Cloudflare Turnstile anti-spam keys.</div>`;return `<div class="captcha-box"><small>Security check provided by Cloudflare Turnstile. The token is validated by the Roamwise server before submission.</small><div class="cf-turnstile" data-sitekey="${escapeHtml(state.turnstileSiteKey)}" data-theme="light"></div></div>`;}
  let turnstileLoadPromise=null;
  function mountTurnstileWidgets(){if(!state.turnstileSiteKey)return;const widgets=[...document.querySelectorAll('.cf-turnstile:not([data-mounted])')];if(!widgets.length)return;if(window.turnstile){widgets.forEach(el=>{try{const widgetId=window.turnstile.render(el,{sitekey:state.turnstileSiteKey,theme:'light'});el.dataset.widgetId=String(widgetId);el.dataset.mounted='true';}catch(e){console.warn('Turnstile widget could not render.',e);}});return;}if(!turnstileLoadPromise){turnstileLoadPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;script.onload=resolve;script.onerror=reject;document.head.appendChild(script);});}turnstileLoadPromise.then(()=>mountTurnstileWidgets()).catch(()=>toast('Anti-spam verification could not load. Please try again later.',true));}

  function contactPage(){return `<section class="page-hero"><div class="container"><span class="section-kicker">We're listening</span><h1 class="page-title">Contact Roamwise.</h1><p>Questions about a guide, a trip plan, accessibility, your account or the community? Send a message. Please don't include passport numbers, payment-card details or other sensitive information.</p></div></section><section class="section"><div class="container community-layout"><div class="panel"><h2>Send us a message</h2><p>Required fields are marked. In the live service, submissions are rate-limited and protected by server-verified anti-bot checks.</p><form id="contact-form" class="form-grid"><div class="form-field"><label for="contact-name">Your name</label><input id="contact-name" class="field" name="name" minlength="2" maxlength="80" autocomplete="name" required></div><div class="form-field"><label for="contact-email">Email address</label><input id="contact-email" class="field" name="email" type="email" maxlength="254" autocomplete="email" required></div><div class="form-field full"><label for="contact-subject">What is this about?</label><select class="select-field" id="contact-subject" name="subject"><option>General enquiry</option><option>Country guide correction</option><option>Account or privacy request</option><option>Supporter payment</option><option>Accessibility feedback</option><option>Safety or illegal-content report</option></select></div><div class="form-field full"><label for="contact-message">Message</label><textarea class="text-field" id="contact-message" name="message" rows="6" minlength="10" maxlength="5000" required placeholder="Tell us how we can help…"></textarea><small>Up to 5,000 characters. Please do not send sensitive personal data.</small></div><div class="honeypot" aria-hidden="true"><label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label></div><div class="form-field full">${captchaPreview()}</div><div class="form-field full"><label class="checkbox-label"><input type="checkbox" name="privacyAcknowledged" value="yes" required> I have read the <button type="button" class="link-btn" data-nav="privacy">Privacy Notice</button> and understand how my message will be handled.</label></div><div class="form-actions form-field full"><button class="btn btn-primary" type="submit" ${state.turnstileSiteKey?'':'disabled'}>Send message ↗</button></div></form><p class="form-hint">Messages are stored in the Roamwise support inbox and accessible only to authorised administrators for responding to your enquiry.</p></div><aside class="panel"><span class="section-kicker">Before you write</span><h2>Useful shortcuts</h2><div class="community-rules"><div class="community-rule"><b>Guide corrections</b><span>Include the country and the source/date of the information you believe needs updating.</span></div><div class="community-rule"><b>Privacy requests</b><span>Use the contact form and choose “Account or privacy request”. We may ask for proportionate identity verification.</span></div><div class="community-rule"><b>Content reports</b><span>Use the dedicated report page to identify a specific forum post or other material you believe is illegal or violates our rules.</span></div></div><div class="notice-card spaced-top">The operator's legal identity, postal address and support email must be completed here before the real service is opened to the public.</div></aside></div></section>`;}
  function forumPage(){return `<section class="page-hero"><div class="container"><span class="section-kicker">Backpacker community</span><h1 class="page-title">Real routes. Real experiences.</h1><p>Share what worked, ask practical questions and help other travellers make better-informed decisions. Posts are reviewed before public display in this version.</p></div></section><section class="section"><div class="container community-layout"><div><div class="admin-toolbar"><div><h2>Community discussions</h2><p>Experiences and tips from fellow backpackers.</p></div><button class="btn btn-primary btn-sm" data-action="new-topic">Start a discussion</button></div><div id="forum-list"><div class="loader">Loading community discussions…</div></div></div><aside><div class="panel"><span class="section-kicker">Community first</span><h2>Travel kind. Share carefully.</h2><div class="community-rules"><div class="community-rule"><b>Be respectful</b><span>No harassment, hate, threats, discrimination or personal attacks.</span></div><div class="community-rule"><b>Protect privacy</b><span>Never post passport details, booking references, home addresses or live precise location.</span></div><div class="community-rule"><b>Be transparent</b><span>Disclose sponsorship, affiliate links, commercial interests and first-hand versus second-hand advice.</span></div><div class="community-rule"><b>Report concerns</b><span>Use the report tool to flag illegal content, scams, unsafe advice or rule violations.</span></div></div><button class="btn btn-light btn-sm btn-spaced-top" data-nav="community-guidelines">Read community guidelines</button></div><div class="notice-card spaced-top">Forum posts are user opinions, not verified Roamwise recommendations. Check dates, official travel advice and current local conditions.</div></aside></div></section>`;}
  function forumThreadPage(){return `<section class="section"><div class="container"><button class="back-link" data-nav="forum">← Back to community</button><div id="forum-thread-content" class="spaced-top"><div class="loader">Loading discussion…</div></div></div></section>`;}
  function reportPage(){const target=state.reportTarget||{};return `<section class="page-hero"><div class="container"><span class="section-kicker">Notice & action</span><h1 class="page-title">Report content.</h1><p>Tell us about a specific post, reply or other material that you believe is illegal or breaches the Roamwise rules. A report is reviewed by the operator; submitting it does not guarantee removal.</p></div></section><section class="section"><div class="container legal-wrap"><div class="panel"><form id="report-form" class="form-grid"><div class="form-field"><label>Content type</label><select class="select-field" name="targetType"><option ${target.targetType==='TOPIC'?'selected':''} value="TOPIC">Forum discussion</option><option ${target.targetType==='REPLY'?'selected':''} value="REPLY">Forum reply</option><option value="OTHER">Other Roamwise content</option></select></div><div class="form-field"><label>Content ID or URL</label><input class="field" name="targetUrl" value="${escapeHtml(target.targetUrl||location.href)}" maxlength="500" placeholder="Link to the content"></div><div class="form-field full"><label>Reason</label><select class="select-field" name="reason" required><option value="">Choose a reason…</option><option>Illegal content</option><option>Harassment or hate</option><option>Threats or targeted abuse</option><option>Scam, fraud or impersonation</option><option>Dangerous or misleading content</option><option>Privacy or personal-data exposure</option><option>Copyright or intellectual-property concern</option><option>Other breach of community rules</option></select></div><div class="form-field"><label>Your name</label><input class="field" name="name" minlength="2" maxlength="80" autocomplete="name" required></div><div class="form-field"><label>Your email address</label><input class="field" name="email" type="email" maxlength="254" autocomplete="email" required></div><div class="form-field full"><label>Explain the concern</label><textarea class="text-field" name="details" minlength="10" maxlength="5000" rows="5" required placeholder="Identify the material and explain why it should be reviewed…"></textarea></div><div class="honeypot" aria-hidden="true"><label>Leave empty<input name="website" tabindex="-1" autocomplete="off"></label></div><div class="form-field full">${captchaPreview()}</div><div class="form-field full"><label class="checkbox-label"><input type="checkbox" name="goodFaithConfirmed" value="yes" required> I have a good-faith belief that this notice is accurate and complete.</label></div><div class="form-actions form-field full"><button class="btn btn-primary" type="submit" ${state.turnstileSiteKey?'':'disabled'}>Submit report</button></div></form><p class="form-hint">Please submit a separate report for each item. False, abusive or knowingly misleading notices may be disregarded. We may contact you for clarification.</p></div></div></section>`;}
  function sitemapPage(){const groups=[['Explore',[['Home','home'],['Country guides','guides'],['Trip planner','planner'],['Backpacker forum','forum'],['Reviews & rankings','leaderboard'],['Support Roamwise','support']]],['Help',[['Contact','contact'],['Report content','report'],['Community guidelines','community-guidelines']]],['Policies',[['Privacy notice','privacy'],['Terms of use','terms'],['Cookie policy','cookies'],['Travel disclaimer','disclaimer']]],['Your account',[['Sign in','signin'],['Create account','signup'],['My account','account']]]];return `<section class="page-hero"><div class="container"><span class="section-kicker">Find your way</span><h1 class="page-title">Roamwise site map.</h1><p>A structured overview of public information, community tools, policies and member features.</p></div></section><section class="section"><div class="container"><div class="sitemap-grid">${groups.map(([title,items])=>`<div class="sitemap-group"><h3>${title}</h3>${items.map(([label,page])=>`<button data-nav="${page}">${label} ↗</button>`).join('')}</div>`).join('')}<div class="sitemap-group"><h3>Country guides</h3>${state.guides.filter(g=>g.published!==false).map(g=>`<button data-guide="${escapeHtml(g.slug)}">${escapeHtml(g.flag)} ${escapeHtml(g.country)}</button>`).join('')}</div></div></div></section>`;}
  function legalLayout(kicker,title,intro,body){return `<section class="page-hero"><div class="container"><span class="section-kicker">${kicker}</span><h1 class="page-title">${title}</h1><p>${intro}</p></div></section><section class="section"><div class="legal-wrap"><div class="draft-warning"><strong>Operator completion required.</strong> This is a practical draft for product implementation, not a lawyer-approved policy. Replace every bracketed placeholder, confirm actual vendors and data flows, and obtain Maltese/EU legal review before public launch. Do not rely on this draft as a liability shield.</div><article class="legal-card"><div class="legal-meta"><span>Draft for Roamwise</span><span>Draft review: 23 December 2026</span><span>Jurisdiction: Malta / EU – confirm</span></div>${body}</article><div class="legal-link-row"><button data-nav="privacy">Privacy</button><button data-nav="terms">Terms</button><button data-nav="cookies">Cookies</button><button data-nav="disclaimer">Travel disclaimer</button><button data-nav="contact">Contact</button></div></div></section>`;}
  function privacyPage(){return legalLayout('Data protection','Privacy notice','This notice explains how the Roamwise operator collects and uses personal data when people browse the site, create accounts, plan trips, contact us or participate in the forum.',`
    <h2>1. Who is responsible?</h2><p>The data controller is <strong>[FULL LEGAL NAME / REGISTERED BUSINESS NAME]</strong>, established at <strong>[FULL POSTAL ADDRESS, MALTA]</strong> ("Roamwise", "we", "us"). Contact: <strong>[PRIVACY EMAIL]</strong>. Company/registration number: <strong>[IF APPLICABLE]</strong>. Do not launch until these details are completed and the operating entity is confirmed.</p>
    <h2>2. Personal data we may process</h2><ul><li><b>Account details:</b> name, email, password hash, account status, verification and supporter-access status.</li><li><b>Trip planning:</b> departure point, travel dates, destinations, routes, traveller count and budget estimates that you choose to save.</li><li><b>Community content:</b> forum titles, posts, replies, route ratings (1–5 stars), optional short review comments, helpful votes, public display name, selected avatar identifier, reputation totals and moderation records.</li><li><b>Contact and reports:</b> name, email, subject, message, reported content reference, notice rationale, good-faith confirmation and moderation status.</li><li><b>Security and technical data:</b> session identifiers, limited server logs, IP-related signals used for rate limiting and anti-abuse controls, browser/device signals processed by Turnstile where enabled.</li><li><b>Payment metadata:</b> payment status, amount, currency, dates, Stripe references and supporter access. Card details are handled by the payment provider and are not intended to be stored by Roamwise.</li></ul>
    <h2>3. Why we use it and proposed lawful bases</h2><p>We use information to provide accounts, saved itineraries and paid features; respond to enquiries; operate and moderate the forum; prevent fraud, spam and abuse; maintain security; meet accounting and other legal obligations; and resolve disputes. The proposed GDPR bases are contract (Article 6(1)(b)) for requested account and paid services, legitimate interests (Article 6(1)(f)) for security, moderation and service administration where a documented balancing test supports it, legal obligation (Article 6(1)(c)) where a specific law requires records, and consent (Article 6(1)(a)) only for optional processing such as marketing or non-essential analytics where used. The operator must confirm the basis for each actual processing activity. Consent is not bundled with account registration.</p>
    <h2>4. Who may receive data?</h2><p>Depending on the production setup, data may be processed by the hosting provider, database/backup provider, transactional email provider, Stripe or another payment provider, Cloudflare Turnstile for anti-bot checks, and professional advisers or public authorities where legally required. Replace this list with the actual providers, their legal names, locations, roles and links to their notices. Put appropriate processor agreements in place where required.</p>
    <h2>5. International transfers</h2><p>Some providers may process data outside the European Economic Area. Before enabling a provider, identify the countries involved and confirm an applicable transfer mechanism and safeguards, such as an adequacy decision or appropriate contractual safeguards. The actual provider list and transfer details must be disclosed here.</p>
    <h2>6. Retention</h2><p>We keep data only for as long as needed for the stated purpose, then delete or anonymise it unless a legal retention obligation or legal claim requires longer retention. Before launch, publish a specific retention schedule covering inactive accounts, trip plans, forum content, reports, contact messages, security logs, payment records and backups. Suggested operational targets must be checked with Maltese counsel and an accountant; this draft does not invent a statutory period.</p>
    <h2>7. Your rights</h2><p>Subject to the conditions and exceptions in law, you may request access, rectification, erasure, restriction, portability, or object to certain processing. Where processing is based on consent, you may withdraw it. You may complain to the Maltese Information and Data Protection Commissioner (IDPC). Contact us first at <strong>[PRIVACY EMAIL]</strong>. We may request information reasonably necessary to verify identity and protect the account. Rights and exemptions depend on the circumstances.</p>
    <h2>8. Forum and public visibility</h2><p>Forum posts and replies may be visible to the public after moderation approval. If you submit a route review, its rating and comment may be published with your display name and selected avatar after moderation. The public leaderboard shows the display name, avatar, rank and contribution statistics of ranked members. Reputation is based on approved reviews and unique helpful votes, never payments. Do not include sensitive data, private contact details, booking references, identity documents or real-time location. Removing an account may not automatically erase public posts where retaining or anonymising them is justified; define the exact deletion workflow and disclose it before launch.</p>
    <h2>9. Cookies and local storage</h2><p>The live platform is intended to use essential session/security cookies for sign-in and request protection. The standalone preview stores demo data in browser local storage. Optional analytics or advertising technologies are not enabled in this prototype. If optional technologies are added, obtain consent where required before setting them and provide a usable preference control.</p>
    <h2>10. Security and breaches</h2><p>We use proportionate technical and organisational safeguards, but no internet service can promise absolute security. The operator will maintain access controls, updates, encrypted backups, incident response and data-breach procedures. Report a suspected privacy incident to <strong>[SECURITY / PRIVACY EMAIL]</strong>.</p>
    <h2>11. Changes</h2><p>We may update this notice when processing changes. Material changes will be communicated through the site or by email where appropriate. The current effective date must be displayed after legal review.</p>
    <h2>12. Supervisory authority</h2><p>Maltese residents may contact the <a href="https://idpc.org.mt/" target="_blank" rel="noopener">Information and Data Protection Commissioner</a>. See the IDPC's <a href="https://idpc.org.mt/for-individuals/your-rights/" target="_blank" rel="noopener">data protection rights guidance</a>.</p>`);}
  function termsPage(){return legalLayout('Terms of service','Terms of use','These terms govern access to Roamwise, including guides, trip-planning tools, paid supporter features and community discussions.',`
    <h2>1. Operator and acceptance</h2><p>Roamwise is operated by <strong>[FULL LEGAL NAME]</strong>, <strong>[POSTAL ADDRESS]</strong>, Malta, contact <strong>[SUPPORT EMAIL]</strong>, registration number <strong>[IF APPLICABLE]</strong>. By using the service, you agree to these terms. If you do not agree, do not use member or community features. Mandatory consumer rights remain unaffected.</p>
    <h2>2. Eligibility and accounts</h2><p>You must provide accurate account information, keep credentials confidential and promptly tell us about suspected unauthorised access. Do not create accounts using another person's identity or circumvent suspensions. The operator may suspend or close accounts for serious or repeated breaches, security risks, unlawful activity or legal requirements, with reasons and review channels where applicable.</p>
    <h2>3. What Roamwise provides</h2><p>Roamwise provides independent travel information, country guides, route ideas, budget-estimation tools and user discussions. It is not a travel agent, carrier, accommodation provider, insurer, tour operator, immigration adviser, legal adviser or medical provider unless a separate written agreement explicitly says otherwise. We do not book or supply third-party travel services through this guide.</p>
    <h2>4. Information accuracy and external providers</h2><p>Travel prices, schedules, availability, entry rules, safety conditions, insurance terms and local laws can change without notice. Estimates are planning aids, not quotes or guarantees. You are responsible for checking current requirements with official authorities, airlines, transport operators, accommodation providers and insurers before paying or travelling. External links are provided for convenience; we do not control or endorse every third-party service.</p>
    <h2>5. User-generated content</h2><p>You retain ownership of content you create. You grant Roamwise a non-exclusive, worldwide, royalty-free licence to host, store, reproduce, format and display that content solely to provide, secure, moderate, back up and maintain the community service. If a route review is approved, the rating, comment, your public display name and selected avatar may be displayed publicly on the route page and leaderboard. Do not include personal or sensitive information in public reviews. This licence ends when content is deleted, subject to technical backups, legal obligations, dispute handling and content already shared by others. You confirm that you have the rights needed to post and that your content is not unlawful or infringing.</p>
    <h2>6. Prohibited conduct</h2><p>You must not post illegal content, threats, harassment, hate speech, personal data without a lawful reason, scams, malware, copyright-infringing material, deceptive reviews, undisclosed advertising, dangerous instructions or knowingly false travel claims. Do not impersonate people or organisations, scrape the service, spam users or interfere with security. See the <a href="${routeHref('community-guidelines')}" data-nav="community-guidelines">Community Guidelines</a>.</p>
    <h2>7. Moderation and reports</h2><p>Forum submissions and route reviews may be held for review before publication. We may restrict, remove or disable content and accounts under these terms or applicable law. Only moderator-approved route reviews appear publicly or count toward route averages and reputation. People can submit a report through our <a href="${routeHref('report')}" data-nav="report">notice and action form</a>. Where the Digital Services Act applies, we will operate required notice, review and statement-of-reasons procedures. Not every DSA obligation applies identically to every service; the operator must assess its provider classification and size-based exemptions with counsel.</p>
    <h2>8. Supporter Pass and payments</h2><p>A Supporter Pass is a paid digital service benefit with the duration and features shown at checkout; it is not automatically a charitable donation or tax-deductible contribution. Price, VAT treatment, payment frequency, renewal, cancellation, refund rules and any withdrawal-right waiver/acknowledgement must be clearly disclosed before checkout. The live checkout terms and confirmation must be reviewed for Malta/EU consumer law. Payments are handled by the stated payment provider; its terms also apply.</p>
    <h2>9. Availability and security</h2><p>We may maintain, update or temporarily suspend the service. We will take reasonable steps to protect availability and data, but do not guarantee uninterrupted access or that the service is free from errors or harmful components. Keep copies of important travel plans and do not rely on the site as your only source of travel information.</p>
    <h2>10. Liability</h2><p>Nothing in these terms excludes or limits liability where such exclusion or limitation is prohibited by law, including applicable liability for fraud, intentional misconduct, death or personal injury caused by negligence, or mandatory consumer rights. Subject to mandatory law, Roamwise is not responsible for independent decisions made by users or third-party providers, or for losses caused by outdated third-party schedules, prices, entry rules or conditions that we do not control. Obtain legal review of any limitation wording before publication.</p>
    <h2>11. Complaints and disputes</h2><p>Contact <strong>[SUPPORT EMAIL]</strong> first. Applicable consumer and dispute-resolution rights are not reduced by this process. Governing law and jurisdiction: <strong>[MALTA – CONFIRM WITH COUNSEL AND MANDATORY CONSUMER RULES]</strong>.</p>
    <h2>12. Changes</h2><p>We may update these terms for legal, security or service changes. We will communicate material changes where required. Continued use after the effective date may constitute acceptance only where legally valid.</p>`);}
  function cookiesPage(){return legalLayout('Device storage','Cookie policy','This page explains cookies and similar technologies used by the production Roamwise service and the standalone demo.',`
    <h2>1. Essential session cookies</h2><p>The production service uses a first-party session cookie to keep members signed in and protect authenticated requests. It is HTTP-only, secure when HTTPS is enabled, SameSite=Lax and time-limited. These technologies are necessary for the service requested by the user. Confirm exact names, purposes and expiry against the deployed configuration before launch.</p>
    <h2>2. Anti-bot technology</h2><p>If enabled, Cloudflare Turnstile helps protect contact, forum and report forms. Cloudflare says the service processes technical signals such as IP address, TLS fingerprint, user-agent and site key for bot detection. The operator must list this processing in the Privacy Notice and review Cloudflare's privacy documents and processor terms. See the <a href="https://developers.cloudflare.com/turnstile/reference/turnstile-privacy-addendum/" target="_blank" rel="noopener">Turnstile Privacy Addendum</a>.</p>
    <h2>3. Demo local storage</h2><p>The standalone HTML preview stores sample users, trips, forum activity, route reviews, avatar selections and contact submissions in this browser's local storage. This is demo-only data and is not transmitted to Roamwise's production database. Do not enter real personal or payment information in the demo. You can clear the demo data using the browser's site-data controls.</p>
    <h2>4. Analytics and advertising</h2><p>No analytics or advertising tags are included in this release. If they are introduced, the operator must assess consent requirements and provide an effective accept/reject/preferences interface before non-essential technologies are set. A policy page alone is not consent.</p>`);}
  function disclaimerPage(){return legalLayout('Important information','Travel & budget disclaimer','Roamwise is a planning resource, not a substitute for official, professional or real-time advice.',`
    <h2>Travel and safety</h2><p>Country information, route suggestions, seasonal notes and safety summaries are general information only. Conditions can change quickly. Verify entry and visa requirements, travel advisories, local laws, transport timetables, weather, health requirements and safety arrangements using official sources immediately before departure.</p>
    <h2>Prices and budgets</h2><p>Prices, food baskets, transport fares, accommodation ranges and trip calculations are estimates based on stated assumptions or cited sources and dates. They may be incomplete, stale, geographically unrepresentative or unavailable at the quoted rate. Actual prices depend on timing, supplier, city, season, exchange rates, taxes and individual choices. Always confirm the final amount with the provider.</p>
    <h2>Insurance and health</h2><p>Roamwise does not recommend, arrange, underwrite or sell insurance. Any insurance cost entered is a user estimate. Read the policy, exclusions, geographical limits, activity restrictions, medical declarations, excesses and claim procedures directly with the insurer. No medical advice is provided.</p>
    <h2>Routes and transport</h2><p>Suggested routes are inspiration, not live journey plans. Check current operators, station locations, service disruptions, accessibility, booking conditions and safe return options. Do not enter restricted areas or rely on unverified forum directions.</p>
    <h2>Community experiences</h2><p>Posts are user-generated and may be inaccurate, subjective, promotional or out of date. Publication does not mean Roamwise has verified or endorsed the content. Use judgement and independently verify material that affects safety, legal compliance or spending.</p>
    <h2>No guarantee</h2><p>We make no promise that a trip will fit a particular budget or that a route, business, product or destination will meet personal expectations. Nothing here excludes rights or remedies that cannot lawfully be excluded.</p>`);}
  function communityGuidelinesPage(){return legalLayout('Community standards','Community guidelines','The Roamwise forum is a place for useful, respectful, first-hand travel discussion. These guidelines apply to topics, replies, profile names and messages.',`
    <h2>1. Be useful and respectful</h2><p>Stay on topic, explain whether advice is first-hand, include relevant dates and avoid insults, harassment, threats, hate, discrimination or targeted abuse.</p>
    <h2>2. Keep people safe</h2><p>Do not publish passport or ID images, booking references, private addresses, phone numbers, private messages, financial details, or another person's personal information. Avoid posting real-time precise locations, particularly for people who have not agreed to share them.</p>
    <h2>3. No scams or hidden promotions</h2><p>No phishing, impersonation, fake accommodation or transport offers, pyramid schemes, fraudulent fundraising, spam or misleading claims. Disclose sponsorship, affiliate links, free stays, paid partnerships and commercial interests clearly.</p>
    <h2>4. No dangerous or unlawful content</h2><p>Do not encourage illegal activity, evade border controls, trespass, enter restricted areas or ignore official safety warnings. Do not post instructions that could put travellers or local communities at risk.</p>
    <h2>5. Reviews and reputation</h2><p>Members may submit one route review per listed route and account. Reviews can include a 1–5 star rating and a short optional comment. New reviews are held for moderation; only published reviews contribute to the public average and reputation calculation. Members may choose one of the 100 Roamwise avatar illustrations. Public leaderboard entries display a member name, avatar, rank and contribution statistics. A review is an individual opinion, not proof of travel, and ranks do not establish professional expertise. Payments and Supporter Pass status do not increase reputation.</p><h2>6. Copyright and authenticity</h2><p>Post only text and images you created or have permission to share. Do not copy entire guidebooks, articles, maps or other people's photographs. Do not invent personal experiences, fake reviews or claim expertise you do not have.</p>
    <h2>7. Moderation</h2><p>New topics and replies may be queued for moderator review. Moderators may reject, edit only for formatting, hide or remove content, lock discussions or restrict accounts under the Terms. We aim to handle clear reports promptly, but no response time is guaranteed. Serious or urgent safety matters should be reported to appropriate local authorities, not only to this forum.</p>
    <h2>8. Report and appeal</h2><p>Use the <a href="${routeHref('report')}" data-nav="report">report content form</a> to identify the specific material and reason. If your content is restricted, contact <strong>[MODERATION EMAIL]</strong> with the decision reference to request a review. Where legally required, notices and statements of reasons will follow the applicable Digital Services Act process.</p>`);}
  function loadForum(){const target=document.getElementById('forum-list');if(!target)return;api('/api/community/topics').then(data=>{const topics=data.topics||[];target.innerHTML=topics.length?`<div class="topic-list">${topics.map(t=>`<article class="topic-card"><div class="topic-meta"><span class="category-tag">${escapeHtml(t.category)}</span><span>By ${escapeHtml(t.authorName||'Community member')}</span><span>${date(t.createdAt)}</span><span>${Number(t.replyCount||0)} replies</span></div><h3><button class="link-btn" data-open-thread="${escapeHtml(t.id)}">${escapeHtml(t.title)}</button></h3><p>${escapeHtml(t.body.slice(0,240))}${t.body.length>240?'…':''}</p><div class="topic-actions"><button class="btn btn-light btn-sm" data-open-thread="${escapeHtml(t.id)}">Read discussion ↗</button><button class="btn btn-ghost btn-sm" data-report-topic="${escapeHtml(t.id)}">Report</button></div></article>`).join('')}</div>`:'<div class="empty-state"><h3>No published discussions yet.</h3><p>Start a conversation and help the community grow.</p></div>';}).catch(e=>{target.innerHTML=`<div class="notice warning">${escapeHtml(e.message)}</div>`;});}
  function loadForumThread(id){const target=document.getElementById('forum-thread-content');if(!target)return;api(`/api/community/topics/${encodeURIComponent(id)}`).then(data=>{const t=data.topic;const replies=data.replies||[];target.innerHTML=`<article class="panel"><div class="topic-meta"><span class="category-tag">${escapeHtml(t.category)}</span><span>By ${escapeHtml(t.authorName||'Community member')}</span><span>${date(t.createdAt)}</span><span>${Number(t.views||0)} views</span></div><h1 class="page-title">${escapeHtml(t.title)}</h1><div class="post-body">${escapeHtml(t.body)}</div><div class="thread-report"><button class="btn btn-ghost btn-sm" data-report-topic="${escapeHtml(t.id)}">Report this discussion</button></div></article><section class="panel spaced-top"><h2>${replies.length} ${replies.length===1?'reply':'replies'}</h2>${replies.map(r=>`<div class="reply-card"><div class="topic-meta"><b>${escapeHtml(r.authorName||'Community member')}</b><span>${date(r.createdAt)}</span></div><p class="post-body">${escapeHtml(r.body)}</p><button class="link-btn" data-report-reply="${escapeHtml(r.id)}">Report reply</button></div>`).join('')||'<p class="form-hint">Be the first to add a helpful response.</p>'}</section><section class="panel spaced-top"><h2>Add your experience</h2>${state.user?`<form id="reply-form" class="modal-form"><input type="hidden" name="topicId" value="${escapeHtml(t.id)}"><div class="form-field"><label for="reply-body">Your reply</label><textarea id="reply-body" class="text-field" name="body" rows="4" minlength="5" maxlength="5000" required></textarea></div>${captchaPreview()}<button class="btn btn-primary" type="submit" ${state.turnstileSiteKey?'':'disabled'}>Submit reply</button><p class="form-hint">Replies are held for moderator review before they appear publicly.</p></form>`:`<p>Sign in to join the discussion.</p><button class="btn btn-primary" data-action="signin">Sign in</button>`}</section>`;mountTurnstileWidgets();}).catch(e=>{target.innerHTML=`<div class="empty-state"><h2>Discussion unavailable</h2><p>${escapeHtml(e.message)}</p><button class="btn btn-light" data-nav="forum">Back to community</button></div>`;});}
  function loadCommunityAdmin(){const target=document.getElementById('admin-content');if(!target)return;target.innerHTML='<div class="loader">Loading moderation queue…</div>';api('/api/admin/community').then(data=>{const renderItems=(items,kind)=>items.map(item=>{const title=item.title||item.subject||item.reason||'Community item';const text=item.body||item.message||item.details||'';const id=item.id;const controls=kind==='review'?`<button class="btn btn-primary btn-sm" data-moderate-review="${escapeHtml(id)}" data-value="PUBLISHED">Approve</button><button class="btn btn-danger btn-sm" data-moderate-review="${escapeHtml(id)}" data-value="HIDDEN">Hide</button>`:kind==='topic'?`<button class="btn btn-primary btn-sm" data-moderate-topic="${escapeHtml(id)}" data-value="PUBLISHED">Approve</button><button class="btn btn-danger btn-sm" data-moderate-topic="${escapeHtml(id)}" data-value="HIDDEN">Hide</button>`:kind==='reply'?`<button class="btn btn-primary btn-sm" data-moderate-reply="${escapeHtml(id)}" data-value="PUBLISHED">Approve</button><button class="btn btn-danger btn-sm" data-moderate-reply="${escapeHtml(id)}" data-value="HIDDEN">Hide</button>`:kind==='contact'?`<button class="btn btn-light btn-sm" data-moderate-contact="${escapeHtml(id)}" data-value="CLOSED">Mark closed</button>`:`<button class="btn btn-primary btn-sm" data-moderate-report="${escapeHtml(id)}" data-value="REVIEWING">Reviewing</button><button class="btn btn-light btn-sm" data-moderate-report="${escapeHtml(id)}" data-value="DISMISSED">Dismiss</button><button class="btn btn-danger btn-sm" data-moderate-report="${escapeHtml(id)}" data-value="ACTIONED">Actioned</button>`;return `<div class="admin-community-item"><div class="topic-meta"><b>${escapeHtml(title)}</b><span>${escapeHtml(item.status||'NEW')}</span><span>${date(item.createdAt)}</span></div><p>${escapeHtml(String(text).slice(0,420))}</p><div class="topic-meta">${escapeHtml(item.email||item.reporterName||item.reporterEmail||item.authorName||'')} · ${escapeHtml(item.category||item.reason||'')}</div><div class="topic-actions">${controls}</div></div>`;}).join('')||'<p class="form-hint">Nothing waiting here.</p>';target.innerHTML=`<div class="notice-card">Moderation decisions should be reasoned, proportionate and logged. Review reported content promptly; restrict access only as needed and communicate decisions where appropriate.</div><div class="admin-community-grid spaced-top"><section class="admin-community-card"><h3>Pending discussions (${data.topics.filter(x=>x.status==='PENDING').length})</h3>${renderItems(data.topics.filter(x=>x.status==='PENDING'),'topic')}</section><section class="admin-community-card"><h3>Pending replies (${data.replies.filter(x=>x.status==='PENDING').length})</h3>${renderItems(data.replies.filter(x=>x.status==='PENDING'),'reply')}</section><section class="admin-community-card"><h3>Pending route reviews (${(data.reviews||[]).filter(x=>x.status==='PENDING').length})</h3>${renderItems((data.reviews||[]).filter(x=>x.status==='PENDING').map(x=>({...x,title:`${x.routeName} · ${x.rating}/5 stars`,authorName:x.user?.name||'Member',body:x.comment||'Rating only'})),'review')}</section><section class="admin-community-card"><h3>Content notices (${data.reports.filter(x=>['NEW','REVIEWING'].includes(x.status)).length})</h3>${renderItems(data.reports.filter(x=>['NEW','REVIEWING'].includes(x.status)),'report')}</section><section class="admin-community-card"><h3>Contact inbox (${data.contacts.filter(x=>x.status!=='CLOSED').length})</h3>${renderItems(data.contacts.filter(x=>x.status!=='CLOSED'),'contact')}</section></div>`;}).catch(e=>{target.innerHTML=`<div class="notice warning">${escapeHtml(e.message)}</div>`;});}

  const REGIONAL_ROUTES = {
    spain: [
      {name:'Canary Islands · Gran Canaria',stops:'Las Palmas → Teror → Agaete → Maspalomas → Puerto de Mogán',days:'5–7 days',note:'Island loop with beaches, old towns and mountain scenery.'},
      {name:'Andalusia',stops:'Seville → Córdoba → Granada → Málaga',days:'7–10 days',note:'Historic cities, rail/bus connections and southern coast.'},
      {name:'Catalonia & the northeast',stops:'Barcelona → Girona → Figueres → Costa Brava',days:'5–8 days',note:'City culture followed by coastal villages.'},
      {name:'Central Spain',stops:'Madrid → Toledo → Segovia → Salamanca',days:'5–7 days',note:'Capital city plus compact historic-town excursions.'},
      {name:'Northern Spain',stops:'Bilbao → San Sebastián → Santander → Oviedo',days:'7–10 days',note:'Atlantic coast, food culture and green landscapes.'}
    ],
    portugal: [
      {name:'North Portugal',stops:'Porto → Braga → Guimarães → Douro Valley',days:'4–7 days',note:'Historic centres and wine-country scenery.'},
      {name:'Lisbon & the central coast',stops:'Lisbon → Sintra → Cascais → Óbidos → Coimbra',days:'5–8 days',note:'A practical rail and bus route around the capital.'},
      {name:'Alentejo',stops:'Évora → Beja → Monsaraz',days:'3–5 days',note:'Slower-paced inland towns and landscapes.'},
      {name:'Algarve',stops:'Faro → Tavira → Lagos → Sagres',days:'5–8 days',note:'Coastal walking, beaches and smaller towns.'}
    ],
    morocco: [
      {name:'Imperial cities',stops:'Marrakesh → Casablanca → Rabat → Meknes → Fez',days:'8–12 days',note:'Historic medinas and intercity rail/bus links.'},
      {name:'North & Rif',stops:'Tangier → Chefchaouen → Tetouan',days:'4–7 days',note:'Mediterranean gateway and mountain-town scenery.'},
      {name:'Atlantic coast',stops:'Essaouira → Agadir → Taghazout',days:'5–8 days',note:'Coastal towns and relaxed surf stops.'},
      {name:'Atlas & south',stops:'Marrakesh → Aït Benhaddou → Ouarzazate → Dades Valley',days:'5–8 days',note:'Mountain and desert-edge landscapes; check seasonal road conditions.'}
    ],
    albania: [
      {name:'Northern Alps',stops:'Shkodër → Theth → Valbonë',days:'4–7 days',note:'Mountain hiking region; confirm seasonal transport and trail conditions.'},
      {name:'Central Albania',stops:'Tirana → Krujë → Berat → Gjirokastër',days:'5–8 days',note:'Capital, Ottoman-era towns and cultural stops.'},
      {name:'Albanian Riviera',stops:'Vlorë → Himarë → Dhërmi → Sarandë → Ksamil',days:'5–9 days',note:'Coastal route with seasonal bus frequencies.'}
    ],
    italy: [
      {name:'Northern Italy',stops:'Milan → Verona → Venice → Bologna',days:'6–9 days',note:'Dense rail network and historic city centres.'},
      {name:'Central Italy',stops:'Florence → Siena → Rome → Orvieto',days:'7–10 days',note:'Art cities, regional trains and hill towns.'},
      {name:'Southern Italy',stops:'Naples → Pompeii → Matera → Bari',days:'6–10 days',note:'Archaeology, food culture and southern cities.'},
      {name:'Sicily',stops:'Palermo → Cefalù → Catania → Syracuse',days:'7–10 days',note:'Island rail/bus planning; allow time for transfers.'}
    ],
    malta: [
      {name:'Malta main island',stops:'Valletta → Three Cities → Mdina → Rabat → Marsaxlokk',days:'3–5 days',note:'Use the bus network and walk the compact historic centres.'},
      {name:'Gozo',stops:'Ċirkewwa → Mġarr → Victoria → Xlendi → Marsalforn',days:'2–4 days',note:'Plan ferry timings and local buses.'},
      {name:'Comino day trip',stops:'Ċirkewwa → Blue Lagoon → coastal paths',days:'1 day',note:'Check operator conditions, seasonal access and protected-area rules.'}
    ],
    france: [
      {name:'Paris & the north',stops:'Paris → Lille → Amiens → Rouen',days:'5–8 days',note:'Rail-friendly cities and historic centres.'},
      {name:'West & Atlantic',stops:'Nantes → La Rochelle → Bordeaux',days:'5–8 days',note:'Coastal and city mix.'},
      {name:'South of France',stops:'Toulouse → Carcassonne → Montpellier → Marseille',days:'6–9 days',note:'Historic towns and Mediterranean coast.'},
      {name:'Alps & southeast',stops:'Lyon → Grenoble → Annecy → Nice',days:'7–10 days',note:'Mountain and Riviera region; seasonal conditions matter.'}
    ],
    greece: [
      {name:'Athens & the Peloponnese',stops:'Athens → Nafplio → Mycenae → Kalamata',days:'5–8 days',note:'Mainland road/bus connections and archaeological sites.'},
      {name:'Northern Greece',stops:'Thessaloniki → Meteora → Ioannina',days:'5–8 days',note:'Urban culture, monasteries and mountain scenery.'},
      {name:'Cyclades sampler',stops:'Athens → Syros → Naxos → Paros',days:'7–10 days',note:'Ferry schedules and seasonal prices need checking before booking.'}
    ],
    tunisia: [
      {name:'North Tunisia',stops:'Tunis → Carthage → Sidi Bou Saïd → Bizerte',days:'3–6 days',note:'Historic sites and Mediterranean coast.'},
      {name:'Central heritage route',stops:'Tunis → Kairouan → El Jem → Sfax',days:'4–7 days',note:'Medinas and Roman heritage.'},
      {name:'South & oasis region',stops:'Tozeur → Douz → Matmata',days:'4–7 days',note:'Check current travel advice and local transport before planning remote stretches.'}
    ],
    austria: [
      {name:'Vienna & the east',stops:'Vienna → Bratislava (cross-border option) → Eisenstadt',days:'3–5 days',note:'Urban culture and eastern towns; cross-border travel is optional.'},
      {name:'Salzburg & lakes',stops:'Salzburg → St. Gilgen → Bad Ischl → Hallstatt',days:'4–6 days',note:'Lake district scenery; check seasonal bus and rail connections.'},
      {name:'Tyrol & western Alps',stops:'Innsbruck → Ötztal → Seefeld',days:'4–7 days',note:'Mountain routes; weather and lift operations are seasonal.'}
    ],
    belgium: [
      {name:'Flanders cities',stops:'Brussels → Antwerp → Ghent → Bruges',days:'4–6 days',note:'Compact rail-friendly historic cities.'},
      {name:'Wallonia & the Ardennes',stops:'Namur → Dinant → Durbuy → Liège',days:'3–5 days',note:'River valleys and smaller towns; verify local connections.'}
    ],
    'bosnia-and-herzegovina': [
      {name:'Herzegovina',stops:'Mostar → Blagaj → Počitelj → Trebinje',days:'3–5 days',note:'Historic towns and river landscapes; confirm bus schedules.'},
      {name:'Central Bosnia',stops:'Sarajevo → Travnik → Jajce → Banja Luka',days:'4–7 days',note:'Mountain scenery and historic centres.'}
    ],
    bulgaria: [
      {name:'Sofia & the central mountains',stops:'Sofia → Rila Monastery → Plovdiv → Veliko Tarnovo',days:'5–8 days',note:'Historic cities and mountain excursions.'},
      {name:'Black Sea coast',stops:'Varna → Balchik → Nessebar → Burgas',days:'4–7 days',note:'Coastal towns; more services operate in summer.'}
    ],
    croatia: [
      {name:'Dalmatian coast',stops:'Split → Trogir → Makarska → Dubrovnik',days:'6–9 days',note:'Coastal route with seasonal ferry and bus demand.'},
      {name:'Istria & the north',stops:'Pula → Rovinj → Poreč → Rijeka',days:'4–7 days',note:'Coastal heritage towns and regional connections.'},
      {name:'Inland Croatia',stops:'Zagreb → Karlovac → Plitvice Lakes → Zadar',days:'5–7 days',note:'National-park access and onward services need advance checks.'}
    ],
    czechia: [
      {name:'Bohemia',stops:'Prague → Kutná Hora → Český Krumlov → České Budějovice',days:'5–7 days',note:'Historic towns with rail and coach options.'},
      {name:'Moravia',stops:'Brno → Olomouc → Lednice → Ostrava',days:'4–6 days',note:'University cities, architecture and wine-country scenery.'}
    ],
    denmark: [
      {name:'Copenhagen & Zealand',stops:'Copenhagen → Roskilde → Helsingør → Møns Klint',days:'4–6 days',note:'Rail, local bus and ferry combinations.'},
      {name:'Jutland',stops:'Aarhus → Aalborg → Skagen',days:'4–6 days',note:'Coastal landscapes and northern towns.'}
    ],
    estonia: [
      {name:'North Estonia',stops:'Tallinn → Lahemaa National Park → Rakvere',days:'3–5 days',note:'City break with nature and heritage stops.'},
      {name:'University & lake region',stops:'Tartu → Viljandi → Võru',days:'3–5 days',note:'Smaller towns and inland scenery.'}
    ],
    finland: [
      {name:'Helsinki & the south coast',stops:'Helsinki → Porvoo → Turku → Naantali',days:'4–6 days',note:'Urban culture, coastal towns and ferry options.'},
      {name:'Lakeland',stops:'Tampere → Jyväskylä → Savonlinna',days:'5–8 days',note:'Lake landscapes; check long-distance connections.'}
    ],
    germany: [
      {name:'Berlin & the north',stops:'Berlin → Potsdam → Hamburg → Lübeck',days:'5–8 days',note:'Major cities and historic Hanseatic towns.'},
      {name:'Bavaria',stops:'Munich → Garmisch-Partenkirchen → Füssen → Nuremberg',days:'5–8 days',note:'Alpine scenery and historic cities; mountain conditions vary.'},
      {name:'Rhine & the west',stops:'Cologne → Bonn → Koblenz → Mainz',days:'4–6 days',note:'River towns and rail-connected cities.'}
    ],
    hungary: [
      {name:'Budapest & the Danube Bend',stops:'Budapest → Szentendre → Visegrád → Esztergom',days:'3–5 days',note:'A compact route using regional rail and river options.'},
      {name:'Lake Balaton & west',stops:'Siófok → Tihany → Keszthely → Hévíz',days:'4–6 days',note:'Lake towns; seasonal service levels vary.'}
    ],
    iceland: [
      {name:'Golden Circle & south coast',stops:'Reykjavík → Þingvellir → Geysir → Vík',days:'4–6 days',note:'Weather, daylight and road conditions can change quickly; plan conservatively.'},
      {name:'West Iceland',stops:'Borgarnes → Snæfellsnes Peninsula → Stykkishólmur',days:'3–5 days',note:'Longer gaps between services; check transport before choosing a car-free route.'}
    ],
    ireland: [
      {name:'East & southeast',stops:'Dublin → Wicklow → Kilkenny → Cork',days:'5–8 days',note:'City and heritage route with intercity coach and rail options.'},
      {name:'Wild Atlantic Way sampler',stops:'Galway → Cliffs of Moher → Dingle → Killarney',days:'5–8 days',note:'Coastal landscapes; check local bus frequency and weather.'}
    ],
    latvia: [
      {name:'Riga & Gauja National Park',stops:'Riga → Sigulda → Cēsis → Valmiera',days:'3–5 days',note:'Historic city and accessible nature stops.'},
      {name:'West Latvia',stops:'Jūrmala → Kuldīga → Liepāja',days:'3–5 days',note:'Coastal and small-town route; confirm regional bus times.'}
    ],
    lithuania: [
      {name:'Vilnius & the east',stops:'Vilnius → Trakai → Aukštaitija region',days:'3–5 days',note:'Historic capital and lake district.'},
      {name:'Kaunas & the coast',stops:'Kaunas → Klaipėda → Curonian Spit',days:'3–5 days',note:'Ferry and local bus connections require timetable checks.'}
    ],
    andorra: [
      {name:'Andorra valleys',stops:'Andorra la Vella → Ordino → Canillo → Encamp',days:'3–5 days',note:'Mountain villages and walking routes; seasonal trails and weather matter.'},
      {name:'Western valleys',stops:'La Massana → Pal → Arinsal',days:'2–4 days',note:'Mountain scenery and local bus connections.'}
    ],
    montenegro: [
      {name:'Bay of Kotor',stops:'Kotor → Perast → Herceg Novi → Tivat',days:'3–5 days',note:'Coastal towns; summer congestion can affect travel times.'},
      {name:'Mountains & lakes',stops:'Podgorica → Cetinje → Žabljak → Durmitor',days:'4–7 days',note:'Mountain weather and remote transport require checking.'}
    ],
    netherlands: [
      {name:'Randstad cities',stops:'Amsterdam → Haarlem → Leiden → The Hague → Rotterdam',days:'4–6 days',note:'Frequent rail options between major cities.'},
      {name:'North & east',stops:'Utrecht → Zwolle → Giethoorn → Groningen',days:'4–6 days',note:'Historic towns and rural landscapes; combine rail and local buses.'}
    ],
    'north-macedonia': [
      {name:'Lake Ohrid region',stops:'Ohrid → Struga → Saint Naum',days:'2–4 days',note:'Lakeside walks and heritage sites.'},
      {name:'Skopje & the west',stops:'Skopje → Matka Canyon → Tetovo → Mavrovo',days:'3–5 days',note:'City, canyon and mountain scenery; verify local transport.'}
    ],
    norway: [
      {name:'Oslo & the south',stops:'Oslo → Fredrikstad → Kristiansand → Stavanger',days:'6–9 days',note:'Long distances; compare rail, coach and ferry costs.'},
      {name:'Fjord sampler',stops:'Bergen → Voss → Flåm → Sogndal',days:'4–7 days',note:'Fjord transport can be seasonal and expensive; book carefully.'}
    ],
    poland: [
      {name:'Southern cities',stops:'Kraków → Wieliczka → Zakopane → Wrocław',days:'5–8 days',note:'Historic cities and mountain gateway; check seasonal trails.'},
      {name:'North & central Poland',stops:'Warsaw → Gdańsk → Sopot → Toruń',days:'5–8 days',note:'Rail-friendly cities and Baltic coast.'}
    ],
    romania: [
      {name:'Transylvania',stops:'Brașov → Sighișoara → Sibiu → Cluj-Napoca',days:'5–8 days',note:'Historic towns and mountain landscapes.'},
      {name:'Bucharest & the south',stops:'Bucharest → Sinaia → Brașov',days:'3–5 days',note:'Capital and Carpathian foothills; rail schedules vary.'}
    ],
    serbia: [
      {name:'Belgrade & the north',stops:'Belgrade → Novi Sad → Subotica',days:'3–5 days',note:'Urban culture and northern towns.'},
      {name:'Western Serbia',stops:'Valjevo → Užice → Tara National Park',days:'3–5 days',note:'Nature route; local connections may be limited.'}
    ],
    slovakia: [
      {name:'Bratislava & west',stops:'Bratislava → Trenčín → Žilina',days:'3–5 days',note:'Historic towns and rail links.'},
      {name:'High Tatras',stops:'Poprad → Starý Smokovec → Štrbské Pleso',days:'3–5 days',note:'Mountain trails and cableways are weather and season dependent.'}
    ],
    slovenia: [
      {name:'Alpine Slovenia',stops:'Ljubljana → Bled → Bohinj → Kranjska Gora',days:'4–6 days',note:'Lake and mountain route; check seasonal bus links.'},
      {name:'Karst & the coast',stops:'Postojna → Škocjan Caves → Piran → Koper',days:'3–5 days',note:'Caves, coastal towns and regional connections.'}
    ],
    sweden: [
      {name:'Stockholm & east',stops:'Stockholm → Uppsala → Gävle',days:'3–5 days',note:'Rail-friendly cities and archipelago access.'},
      {name:'West coast',stops:'Gothenburg → Varberg → Halmstad → Malmö',days:'4–6 days',note:'Coastal towns and rail connections.'}
    ],
    switzerland: [
      {name:'Central Switzerland',stops:'Lucerne → Engelberg → Interlaken → Bern',days:'5–8 days',note:'Scenic rail and mountain travel; budget for higher transport costs.'},
      {name:'Lake Geneva & Valais',stops:'Lausanne → Montreux → Sion → Zermatt',days:'5–8 days',note:'Rail-based itinerary with weather-sensitive mountain excursions.'}
    ],
    'united-kingdom': [
      {name:'England cities',stops:'London → Oxford → Bath → Bristol',days:'5–7 days',note:'Advance rail and coach fares can affect the budget substantially.'},
      {name:'Scotland',stops:'Edinburgh → Stirling → Glasgow → Fort William',days:'5–8 days',note:'Rail and coach options; mountain weather and daylight vary.'},
      {name:'Wales',stops:'Cardiff → Brecon Beacons / Bannau Brycheiniog → Conwy',days:'4–6 days',note:'Use local buses carefully; rural frequencies are limited.'}
    ],
    turkey: [
      {name:'Aegean & west',stops:'İzmir → Ephesus → Şirince → Kuşadası',days:'4–6 days',note:'Historic sites and coastal towns; local minibus routes vary.'},
      {name:'Central Anatolia',stops:'Ankara → Cappadocia → Konya',days:'5–7 days',note:'Longer coach journeys between regions.'},
      {name:'Istanbul & northwest',stops:'Istanbul → Edirne → Bursa',days:'4–6 days',note:'Urban history and regional coach/ferry links.'}
    ],
    egypt: [
      {name:'Cairo & Nile heritage',stops:'Cairo → Luxor → Aswan',days:'6–9 days',note:'Use reliable trains or flights; check current advice and site logistics.'},
      {name:'Red Sea coast',stops:'Hurghada → El Gouna → Marsa Alam',days:'4–7 days',note:'Heat, long distances and local transport require planning.'}
    ],
    algeria: [
      {name:'Northern Algeria',stops:'Algiers → Tipaza → Oran → Tlemcen',days:'5–8 days',note:'Confirm entry requirements, transport access and regional travel advice.'},
      {name:'Kabylie gateway',stops:'Algiers → Tizi Ouzou → coastal Kabylie',days:'3–5 days',note:'Check local guidance and transport before travelling.'}
    ],
    luxembourg: [
      {name:'Luxembourg & the north',stops:'Luxembourg City → Vianden → Clervaux',days:'2–4 days',note:'Compact regional towns and local public transport.'},
      {name:'Moselle & east',stops:'Grevenmacher → Echternach → Müllerthal',days:'2–4 days',note:'Walking routes; check trail closures and weather.'}
    ]
  };

  function regionalRoutePreview(guide){
    if(['libya','mauritania'].includes(guide.slug)) return `<article class="country-source-panel"><span class="section-kicker">Travel safety first</span><h3>No standard backpacking route is recommended here</h3><p>Because access, regional security and transport conditions can be complex, Roamwise does not provide a casual route template for ${escapeHtml(guide.country)}. Check current government travel advice and specialist local guidance before making any plans.</p></article>`;
    const routes=REGIONAL_ROUTES[guide.slug]||[{name:`${guide.capital} & nearby region`,stops:`${guide.capital} → nearby towns → a nature or cultural stop`,days:'3–5 days',note:'Build a custom regional sequence in the full planner.'}];
    return `<article class="country-source-panel"><span class="section-kicker">Backpacker route ideas</span><h3>Explore by region within ${escapeHtml(guide.country)}</h3><div class="segment-list">${routes.map((r,i)=>`<div class="segment-card"><div class="segment-card-head"><div><strong>${escapeHtml(r.name)}</strong><p>${escapeHtml(r.stops)}</p><small class="small-note">${escapeHtml(r.days)} · ${escapeHtml(r.note)}</small></div><span class="region-pill">Route ${i+1}</span></div><div class="route-review-linkrow"><span class="small-note">Community feedback</span><button class="btn btn-light btn-sm" data-review-route="${escapeHtml(routeKeyFor(guide.slug,r.name))}" data-route-name="${escapeHtml(r.name)}" data-route-country="${escapeHtml(guide.country)}" data-route-region="${escapeHtml(r.name)}" data-route-stops="${escapeHtml(r.stops)}">Read reviews / rate route ↗</button></div></div>`).join('')}</div><div class="source-note">These are editorial starter routes, not turn-by-turn directions or verified current schedules. Check local transport operators, seasonal connections and official travel advice.</div><button class="btn btn-primary btn-sm" data-plan-country="${escapeHtml(guide.slug)}">Build a route and budget ↗</button></article>`;
  }
  function costOfLivingPanel(countrySlug){
    const datasets=(state.costDatasets||[]).filter(dataset=>dataset.countrySlug===countrySlug&&dataset.published);
    return `<article class="country-source-panel"><span class="section-kicker">Manually maintained cost guide</span><h3>Local cost of living</h3><div id="country-cost-results" aria-live="polite">${datasets.length?datasets.map(costDatasetHtml).join(''):'<p class="small-note">Loading published manual references…</p>'}</div></article>`;
  }
  async function loadPublicCountryCosts(countrySlug){
    const target=document.getElementById('country-cost-results');if(!target||!countrySlug)return;
    try{const result=await api(`/api/cost-of-living/published?countrySlug=${encodeURIComponent(countrySlug)}`);const datasets=result.datasets||[];state.costDatasets=(state.costDatasets||[]).filter(item=>item.countrySlug!==countrySlug).concat(datasets);const current=document.getElementById('country-cost-results');if(current)current.innerHTML=datasets.length?datasets.map(costDatasetHtml).join(''):'<p class="small-note">No published manual price references are available for this country yet.</p>';}
    catch(error){const current=document.getElementById('country-cost-results');if(current)current.innerHTML=`<div class="notice warning">${escapeHtml(error.message)}</div>`;}
  }
  function costDatasetHtml(dataset){
    const entries=dataset.entries||[];
    return `<section class="cost-dataset"><h4>${escapeHtml(dataset.city||dataset.country)}${dataset.city?` <span class="small-note">· ${escapeHtml(dataset.country)}</span>`:''}</h4><p class="small-note">Updated ${date(dataset.updatedAt)} · Currency: ${escapeHtml(dataset.defaultCurrency)}</p>${entries.length?`<div class="table-wrap"><table class="cost-table"><thead><tr><th>Category</th><th>Item</th><th>Price</th><th>Unit</th><th>Observed</th><th>Source</th></tr></thead><tbody>${entries.map((entry)=>`<tr><td>${escapeHtml(entry.category)}</td><td>${escapeHtml(entry.item)}</td><td>${escapeHtml(entry.currency)} ${Number(entry.amount).toFixed(2)}</td><td>${escapeHtml(entry.unit)}</td><td>${date(entry.observedAt)}</td><td>${safeUrl(entry.sourceReference)?`<a href="${escapeHtml(safeUrl(entry.sourceReference))}" target="_blank" rel="noopener">Source ↗</a>`:escapeHtml(entry.sourceReference)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="small-note">No cost entries have been published for this location yet.</p>'}</section>`;
  }
  function routeChoicesHtml(slug,selected=[]){
    const guide=state.guides.find(g=>g.slug===slug);
    if(['libya','mauritania'].includes(slug)) return '<div class="notice warning">Roamwise is not publishing a casual backpacking route for this destination. Review current government travel advice, regional restrictions and specialist local logistics before considering travel.</div>';
    const routes=REGIONAL_ROUTES[slug] || [{name:`${guide?.capital || 'Capital'} & nearby region`,stops:`${guide?.capital || 'Capital'} → add nearby towns → add a nature or coastal stop`,days:'3–5 days',note:'Starter route template. Replace the suggested stops with verified local connections.'}];
    return routes.map((r,i)=>`<label class="route-option"><input type="checkbox" name="regions" value="${escapeHtml(r.name)}" ${selected.includes(r.name)?'checked':''}><span><strong>${escapeHtml(r.name)}</strong>${escapeHtml(r.stops)}<br><small>${escapeHtml(r.days)} · ${escapeHtml(r.note)}</small></span></label>`).join('');
  }
  function legCost(leg,travellers){
    const n=Math.max(1,Number(travellers)||1), nights=Math.max(0,Number(leg.nights)||0), days=Math.max(1,nights+1);
    const flights=(Number(leg.flightOut)||0)+(Number(leg.flightReturn)||0)+(Number(leg.baggage)||0);
    const parts={flights:flights*n,accommodation:(Number(leg.accommodationNight)||0)*nights,food:(Number(leg.foodPerDay)||0)*days*n,packedFood:(Number(leg.packedFood)||0)*n,intercity:Number(leg.intercity)||0,local:Number(leg.local)||0,activities:Number(leg.activities)||0,insurance:(Number(leg.insurance)||0)*n,visa:(Number(leg.visa)||0)*n,sim:Number(leg.sim)||0,other:Number(leg.other)||0};
    parts.subtotal=Object.values(parts).reduce((a,v)=>a+v,0);return parts;
  }
  function tripTotals(trip){
    const travellers=Math.max(1,Number(trip.travellers)||1),legs=(trip.legs||[]).map(l=>({...l,costs:legCost(l,travellers)}));
    const base=legs.reduce((a,l)=>a+l.costs.subtotal,0), contingency=base*(Math.max(0,Number(trip.contingency)||0)/100);
    return {legs,base,contingency,total:base+contingency,perPerson:(base+contingency)/travellers};
  }
  function plannerMetaValues(){return {title:document.getElementById('trip-title')?.value?.trim()||'Backpacking trip',origin:document.getElementById('trip-origin')?.value?.trim()||'',travellers:Math.max(1,Number(document.getElementById('trip-travellers')?.value)||1),startDate:document.getElementById('trip-start')?.value||'',endDate:document.getElementById('trip-end')?.value||'',contingency:Math.max(0,Number(document.getElementById('trip-contingency')?.value)||0)};}
  function draftSummaryHtml(){
    if(!state.plannerDraft.length)return '<div class="empty-state"><strong>No country segments yet.</strong><p>Add a country and select one or more regions to build your route.</p></div>';
    const meta=state.plannerMeta||{travellers:1,contingency:10};
    const temp={...meta,legs:state.plannerDraft};const totals=tripTotals(temp);
    return `<div class="segment-list">${totals.legs.map((l,i)=>`<div class="segment-card"><div class="segment-card-head"><div><h3>${escapeHtml(l.flag||'🌍')} ${escapeHtml(l.country)}</h3><p><strong>Regions:</strong> ${escapeHtml((l.regions||[]).join(' · ')||'Custom route')}<br><strong>Stops:</strong> ${escapeHtml(l.customStops||l.routeStops||'Use route template above')}<br>${l.nights} nights · ${l.nights+1} budget days</p></div><div><div class="segment-cost">${money(l.costs.subtotal*100)}</div><button class="btn btn-danger btn-sm" type="button" data-remove-draft="${i}">Remove</button></div></div><p class="small-note">Flights ${money(l.costs.flights*100)} · stay ${money(l.costs.accommodation*100)} · food ${money((l.costs.food+l.costs.packedFood)*100)} · other ${money((l.costs.subtotal-l.costs.flights-l.costs.accommodation-l.costs.food-l.costs.packedFood)*100)}</p><p class="small-note">Flight: ${escapeHtml(l.flightRoute||'Route not entered')} · ${escapeHtml(l.flightProvider||'Airline not entered')}<br>Insurance: ${escapeHtml(l.insuranceProvider||'Provider not entered')}</p></div>`).join('')}</div><div class="planner-summary"><div class="planner-summary-grid"><div><span>Trip estimate</span><strong>${money(totals.total*100)}</strong></div><div><span>Per traveller</span><strong>${money(totals.perPerson*100)}</strong></div><div><span>Contingency</span><strong>${money(totals.contingency*100)}</strong></div></div></div>`;
  }
  function savedTripsHtml(){
    if(!state.plannerSaved.length)return '<div class="empty-state"><strong>No saved trip reports yet.</strong><p>Your saved plans are private to your account.</p></div>';
    return state.plannerSaved.map(t=>{const tot=tripTotals(t);const countries=[...new Set((t.legs||[]).map(l=>l.country))].join(' · ');return `<div class="saved-trip"><div><strong>${escapeHtml(t.title)}</strong><small>${escapeHtml(countries)} · ${date(t.createdAt)} · ${money(tot.total*100)}</small></div><div class="saved-trip-actions"><button class="btn btn-light btn-sm" data-print-trip="${escapeHtml(t.id)}">Print report</button><button class="btn btn-danger btn-sm" data-delete-trip="${escapeHtml(t.id)}">Delete</button></div></div>`;}).join('');
  }
  async function loadPlannerTrips(){
    if(!state.user || !userHasFullAccess())return;
    try{const data=await api('/api/trips');state.plannerSaved=data.trips||[];const target=document.getElementById('saved-trips');if(target)target.innerHTML=savedTripsHtml();}catch(e){const target=document.getElementById('saved-trips');if(target)target.innerHTML=`<div class="notice warning">${escapeHtml(e.message)}</div>`;}
  }
  async function loadPublishedCosts(countrySlug){
    const target=document.getElementById('cost-of-living-results');if(!target||!countrySlug)return;
    target.innerHTML='<div class="loader">Loading manual cost references…</div>';
    try{const data=await api(`/api/cost-of-living/published?countrySlug=${encodeURIComponent(countrySlug)}`);state.costDatasets=(state.costDatasets||[]).filter(item=>item.countrySlug!==countrySlug).concat(data.datasets||[]);const current=document.getElementById('cost-of-living-results');if(current)current.innerHTML=(data.datasets||[]).length?data.datasets.map(costDatasetHtml).join(''):'<p class="small-note">No published manual prices are available for this country yet. Your planner estimates remain editable.</p>';}
    catch(error){const current=document.getElementById('cost-of-living-results');if(current)current.innerHTML=`<div class="notice warning">${escapeHtml(error.message)}</div>`;}
  }
  function manualCostPanel(countrySlug){
    const guide=state.guides.find(item=>item.slug===countrySlug);
    return `<div class="planner-side-card"><span class="section-kicker">Manual cost references</span><h3>Cost of Living${guide?` · ${escapeHtml(guide.country)}`:''}</h3><p>Prices are manually maintained by Roamwise administrators. Check the source and observation date; trip budget fields below remain your own editable estimates.</p><div id="cost-of-living-results" aria-live="polite"><p class="small-note">${guide?'Loading published manual prices…':'Choose a country to view published references.'}</p></div></div>`;
  }
  function plannerPage(){
    if(!state.user)return `<section class="section"><div class="container"><div class="empty-state"><span class="section-kicker">My trip planner</span><h2>Sign in to plan and save your route.</h2><p>Free Roamwise accounts can browse all public country guides. Create an account to see your personal workspace.</p><button class="btn btn-primary" data-action="signin">Sign in</button> <button class="btn btn-light" data-action="signup">Create free account</button></div></div></section>`;
    if(!userHasFullAccess())return `<section class="planner-hero"><div class="container"><span class="section-kicker">Your private travel workspace</span><h1>Build a smarter backpacking plan.</h1><p>Your free account can explore public country guides and preview one country route. Unlock multi-region itineraries, detailed flight and insurance budgeting, food-cost planning and printable reports with a Supporter Pass.</p></div></section><section class="section-tight"><div class="container"><div class="paywall-card"><span class="supporter-badge">Supporter access · €50–€100</span><h2>Your travel budget, all in one place.</h2><p>One verified Supporter Pass unlocks full access for 12 months.</p><div class="paywall-features"><div class="paywall-feature">✓ Multiple regions in one country</div><div class="paywall-feature">✓ Multi-country route segments</div><div class="paywall-feature">✓ Flights, stays, food and transport totals</div><div class="paywall-feature">✓ Insurance and contingency budget</div><div class="paywall-feature">✓ Published manual cost references</div><div class="paywall-feature">✓ Private saved and printable reports</div></div><div class="planner-actions"><button class="btn btn-primary" data-nav="support">Unlock full access ↗</button><button class="btn btn-light" data-nav="guides">Continue browsing free guides</button></div><p class="small-note">Preview limitation: this demo applies access rules locally. Production access must be granted by verified payment webhooks, and all private trip data must be checked server-side.</p></div></div></section>`;
    const countries=state.guides.map(g=>`<option value="${escapeHtml(g.slug)}" ${state.plannerPrefill===g.slug?'selected':''}>${escapeHtml(g.country)}</option>`).join('');
    const chosen=state.guides.find(g=>g.slug===(state.plannerPrefill||state.guides[0]?.slug))||state.guides[0];
    const draftTrip={...(state.plannerMeta||{travellers:1,contingency:10}),legs:state.plannerDraft};const totals=tripTotals(draftTrip);
    return `<section class="planner-hero"><div class="container"><span class="section-kicker">Supporter workspace <span class="supporter-badge">Full access</span></span><h1>Plan each region. Price every leg.</h1><p>Build a route across regions—even within one country—then add flights, accommodation, food, buses, activities, insurance and a contingency reserve. Save a private report to your account and print it before departure.</p></div></section>
    <section class="section-tight"><div class="container planner-layout"><div>
      <div class="planner-panel"><span class="section-kicker">Step 1 · Trip details</span><h2>Name your backpacking trip</h2><p>These details appear on your printable report. Enter costs in euros and sum them across all country segments. For non-euro destinations, convert local prices using a current exchange rate and record the rate/date separately.</p><div class="planner-fields">
      <div class="planner-field"><label>Trip name</label><input id="trip-title" value="${escapeHtml(state.plannerMeta?.title||'My Europe & North Africa backpacking trip')}" maxlength="90"></div>
      <div class="planner-field"><label>Starting city / airport</label><input id="trip-origin" value="${escapeHtml(state.plannerMeta?.origin||'Malta (MLA)')}" placeholder="e.g. Malta (MLA)"></div>
      <div class="planner-field"><label>Travellers</label><input id="trip-travellers" type="number" min="1" max="20" value="${Number(state.plannerMeta?.travellers||1)}"></div>
      <div class="planner-field"><label>Contingency reserve (%)</label><input id="trip-contingency" type="number" min="0" max="100" step="1" value="${Number(state.plannerMeta?.contingency??10)}"><small>Suggested planning allowance; adjust to your risk tolerance.</small></div>
      <div class="planner-field"><label>Departure date</label><input id="trip-start" type="date" value="${escapeHtml(state.plannerMeta?.startDate||'')}"></div><div class="planner-field"><label>Return date</label><input id="trip-end" type="date" value="${escapeHtml(state.plannerMeta?.endDate||'')}"></div>
      </div></div>
      <div class="planner-panel"><span class="section-kicker">Step 2 · Destination segment</span><h2>Add a country and its regions</h2><p>Choose one or more regional route templates in the same country, or add your own towns. Repeat this step to add more countries to one itinerary.</p>
      <form id="planner-form"><div class="planner-fields">
        <div class="planner-field"><label>Country</label><select id="planner-country" name="countrySlug">${countries}</select></div>
        <div class="planner-field"><label>Nights in this country</label><input type="number" name="nights" min="0" max="365" value="5" required></div>
        <div class="planner-field full"><label>Suggested regional routes (select multiple)</label><div class="route-options" id="route-options">${routeChoicesHtml(chosen?.slug||'')}</div><small>These are starter route clusters, not live public-transport directions. Check seasonal services and travel advisories before booking.</small></div>
        <div class="planner-field full"><label>Your custom stops / sequence</label><textarea name="customStops" placeholder="Add your own route, towns, hostels or stop order…"></textarea></div>
        <div class="planner-field"><label>Flight route / airport codes</label><input type="text" name="flightRoute" maxlength="120" placeholder="e.g. MLA → LPA → MLA"></div><div class="planner-field"><label>Airline / booking note</label><input type="text" name="flightProvider" maxlength="120" placeholder="Airline or booking reference note"></div><div class="planner-field"><label>Outbound flight (€ / traveller)</label><input type="number" name="flightOut" min="0" step="0.01" value="0"></div>
        <div class="planner-field"><label>Return / onward flight (€ / traveller)</label><input type="number" name="flightReturn" min="0" step="0.01" value="0"></div>
        <div class="planner-field"><label>Checked bag / seat / flight extras (€ / traveller)</label><input type="number" name="baggage" min="0" step="0.01" value="0"></div>
        <div class="planner-field"><label>Accommodation (€ / night, whole group)</label><input type="number" name="accommodationNight" min="0" step="0.01" value="0"></div>
        <div class="planner-field"><label>Food & groceries (€ / day / traveller)</label><input type="number" name="foodPerDay" min="0" step="0.01" value="8"><small>Editable estimate; use published manual references or your own current research.</small></div>
        <div class="planner-field"><label>Initial supermarket basket (€ / traveller)</label><input id="packed-food" type="number" name="packedFood" min="0" step="0.01" value="0"><small>Enter the sourced arrival-shop basket for this destination.</small></div>
        <div class="planner-field"><label>Intercity buses / trains (€ total)</label><input type="number" name="intercity" min="0" step="0.01" value="0"></div>
        <div class="planner-field"><label>Local transport (€ total)</label><input type="number" name="local" min="0" step="0.01" value="0"></div>
        <div class="planner-field"><label>Activities & attraction tickets (€ total)</label><input type="number" name="activities" min="0" step="0.01" value="0"></div>
        <div class="planner-field"><label>Travel insurance (€ / traveller)</label><input type="number" name="insurance" min="0" step="0.01" value="0"></div>
        <div class="planner-field"><label>Insurance provider / policy note</label><input type="text" name="insuranceProvider" maxlength="120" placeholder="Insurer / policy name (no policy number)"></div><div class="planner-field full"><label>Insurance cover checklist / notes</label><textarea name="insuranceNotes" maxlength="1200" rows="2" placeholder="Medical, evacuation, repatriation, cancellation, baggage, activities and exclusions to verify…"></textarea></div><div class="planner-field"><label>Visa / entry costs (€ / traveller)</label><input type="number" name="visa" min="0" step="0.01" value="0"></div>
        <div class="planner-field"><label>SIM / data / connectivity (€ total)</label><input type="number" name="sim" min="0" step="0.01" value="0"></div>
        <div class="planner-field"><label>Other / miscellaneous (€ total)</label><input type="number" name="other" min="0" step="0.01" value="0"></div>
      </div><div class="planner-actions"><button type="submit" class="btn btn-primary">+ Add country segment</button><button type="button" class="btn btn-light" data-action="clear-draft">Clear draft</button></div></form>
      </div>
      <div class="planner-panel"><span class="section-kicker">Step 3 · Your route & total</span><h2>Trip estimate</h2><p>Each country segment is calculated using the traveller count, nights and amounts you entered.</p><div id="draft-summary">${draftSummaryHtml()}</div><div class="planner-actions"><button type="button" class="btn btn-primary" data-action="save-trip" ${state.plannerDraft.length?'':'disabled'}>Save private trip report</button><button type="button" class="btn btn-light" data-action="print-draft" ${state.plannerDraft.length?'':'disabled'}>Print draft report</button></div></div>
      <div class="planner-panel"><span class="section-kicker">Your account</span><h2>Saved trip reports</h2><p>Only your signed-in account can retrieve or delete its saved trip plans.</p><div id="saved-trips">${savedTripsHtml()}</div></div>
    </div><aside class="planner-side"><div id="cost-of-living-panel">${manualCostPanel(chosen?.slug||'')}</div><div class="planner-side-card"><h3>Food to carry vs buy locally</h3><p><strong>Pack from home:</strong></p><div class="food-checklist"><label class="food-check"><input type="checkbox"> Empty reusable water bottle (fill after security)</label><label class="food-check"><input type="checkbox"> Small portions of nuts or trail mix</label><label class="food-check"><input type="checkbox"> Oat sachets or compact breakfast portions</label><label class="food-check"><input type="checkbox"> Reusable cutlery and a leakproof container</label></div><p><strong>Usually buy at destination:</strong></p><div class="food-checklist"><label class="food-check"><input type="checkbox"> Rice, pasta, couscous or oats</label><label class="food-check"><input type="checkbox"> Eggs, beans, chickpeas or tuna</label><label class="food-check"><input type="checkbox"> Bread, bananas and seasonal fruit</label><label class="food-check"><input type="checkbox"> Tomatoes, potatoes, onions and vegetables</label></div><div class="source-note">Pack only what you will use. Check airline food rules and destination customs/biosecurity rules, especially for fresh produce, meat, dairy and seeds. Prices and portions vary by city and shop.</div></div><div class="planner-side-card"><h3>Insurance & emergency buffer</h3><p>Enter travel insurance per person in every country segment. Check medical cover, evacuation, exclusions, activities, pre-existing conditions and trip cancellation directly with the insurer. Add an emergency reserve rather than treating the estimate as an exact quote.</p></div></aside></div></section>`;
  }
  function makeTripReportHtml(trip){
    const t=tripTotals(trip),travellers=Math.max(1,Number(trip.travellers)||1);const fmt=x=>money(x*100);
    return `<div class="print-sheet"><div class="muted">ROAMWISE · BACKPACKER BUDGET REPORT</div><h1>${escapeHtml(trip.title||'Backpacking trip')}</h1><p class="muted">Starting from ${escapeHtml(trip.origin||'Not specified')} · ${travellers} traveller(s) · ${escapeHtml(date(trip.startDate))} to ${escapeHtml(date(trip.endDate))}</p><div class="total">Estimated total: ${fmt(t.total)} · ${fmt(t.perPerson)} per traveller</div><p class="muted">Includes ${Number(trip.contingency)||0}% contingency reserve. Prepared ${new Date().toLocaleString()}.</p><h2>Country-by-country breakdown</h2>${t.legs.map((l,i)=>`<h3>${i+1}. ${escapeHtml(l.country)} · ${l.nights} nights</h3><p>${escapeHtml((l.regions||[]).join(' · '))}</p><p><strong>Flight:</strong> ${escapeHtml(l.flightRoute||'Not specified')} · ${escapeHtml(l.flightProvider||'Carrier not specified')}<br><strong>Insurance:</strong> ${escapeHtml(l.insuranceProvider||'Not specified')}<br>${escapeHtml(l.insuranceNotes||'Coverage not yet checked.')}</p><p><strong>Suggested route:</strong> ${escapeHtml(l.routeStops||'Custom route')}<br><strong>Your stops:</strong> ${escapeHtml(l.customStops||'—')}</p><table><tbody><tr><td>Outbound + return / onward flights and bag fees</td><td>${fmt(l.costs.flights)}</td></tr><tr><td>Accommodation</td><td>${fmt(l.costs.accommodation)}</td></tr><tr><td>Food & groceries</td><td>${fmt(l.costs.food+l.costs.packedFood)}</td></tr><tr><td>Intercity + local transport</td><td>${fmt(l.costs.intercity+l.costs.local)}</td></tr><tr><td>Activities</td><td>${fmt(l.costs.activities)}</td></tr><tr><td>Travel insurance</td><td>${fmt(l.costs.insurance)}</td></tr><tr><td>Visa / entry costs</td><td>${fmt(l.costs.visa)}</td></tr><tr><td>SIM + other</td><td>${fmt(l.costs.sim+l.costs.other)}</td></tr><tr><th>Country segment subtotal</th><th>${fmt(l.costs.subtotal)}</th></tr></tbody></table>`).join('')}<h2>Trip total</h2><table><tbody><tr><td>All country segments</td><td>${fmt(t.base)}</td></tr><tr><td>Contingency reserve (${Number(trip.contingency)||0}%)</td><td>${fmt(t.contingency)}</td></tr><tr><th>Estimated trip total</th><th>${fmt(t.total)}</th></tr><tr><th>Estimated per traveller</th><th>${fmt(t.perPerson)}</th></tr></tbody></table><h2>Important notes</h2><p class="muted">This is a user-entered planning estimate, not a quotation or guarantee. Flight, accommodation, insurance, visa, transport and food costs change. Confirm prices with providers before paying. Manually maintained reference prices may be incomplete or outdated. Check source references and observation dates, and confirm current prices independently. Trip amounts in this report are user-entered estimates.</p><p class="muted">Sources: cited manual price references, destination government travel advice, and transport providers.</p></div>`;
  }
  function printTripReport(trip){const target=document.getElementById('print-report');if(!target)return;target.innerHTML=makeTripReportHtml(trip);document.body.classList.add('printing-report');window.print();setTimeout(()=>document.body.classList.remove('printing-report'),1000);}


  function render() {
    const pages={guides:guidesPage,guide:guidePage,leaderboard:leaderboardPage,'route-reviews':routeReviewsPage,account:accountPage,admin:adminPage,support:supportPage,planner:plannerPage,contact:contactPage,forum:forumPage,thread:forumThreadPage,report:reportPage,sitemap:sitemapPage,privacy:privacyPage,terms:termsPage,cookies:cookiesPage,disclaimer:disclaimerPage,'community-guidelines':communityGuidelinesPage};
    const page=(pages[state.page]||homePage)();
    app.innerHTML = `<a class="skip-link" href="#main-content">Skip to content</a>${header()}<main id="main-content" tabindex="-1">${page}</main>${footer()}${renderModal()}<div id="print-report" class="report-print"></div>`;
    applyDestinationPhotos();
    if(state.page==='guide'&&state.slug&&!state.costDatasets.some(item=>item.countrySlug===state.slug))loadPublicCountryCosts(state.slug);
    if(state.page==='planner'&&state.user&&userHasFullAccess()){const slug=state.plannerPrefill||state.guides[0]?.slug;if(slug&&!state.costDatasets.some(item=>item.countrySlug===slug))loadPublishedCosts(slug);}
    const pageTitles={home:'Roamwise — Go further. Spend less.',guides:'Country guides · Roamwise',forum:'Backpacker community · Roamwise',contact:'Contact · Roamwise',privacy:'Privacy notice · Roamwise',terms:'Terms of use · Roamwise',cookies:'Cookie policy · Roamwise',disclaimer:'Travel disclaimer · Roamwise',sitemap:'Site map · Roamwise',leaderboard:'Traveller leaderboard · Roamwise','route-reviews':'Route reviews · Roamwise'};
    document.title=pageTitles[state.page]||`${state.page==='thread'?'Community discussion':state.page} · Roamwise`;
    let robots=document.querySelector('meta[name="robots"]');if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.appendChild(robots);}robots.content=['account','admin','planner'].includes(state.page)?'noindex,nofollow':'index,follow';
    let canonical=document.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href=location.origin+routePath(state.page,state.slug);
    const descriptions={home:'Independent backpacker guides, regional routes and practical travel budgets across Europe and North Africa.',guides:'Browse practical backpacking country guides across Europe and North Africa.',forum:'Share backpacking experience, regional route tips and budget advice with the Roamwise community.',contact:'Contact the Roamwise operator about travel guides, accounts, privacy or community issues.',privacy:'Read how Roamwise collects, uses, shares and protects personal data.',terms:'Terms governing use of Roamwise country guides, trip-planning tools and community features.',cookies:'Cookie and similar-technology information for the Roamwise website.',disclaimer:'Important limitations about travel, safety, prices, insurance and budget estimates on Roamwise.'};
    let description=document.querySelector('meta[name="description"]');if(description)description.content=descriptions[state.page]||'Plan lower-cost backpacking routes with Roamwise.';
    mountTurnstileWidgets();
  }

  async function loadAccount() {
    if (!state.user) return;
    const target = document.getElementById('account-content');
    if (!target) return;
    try {
      const [profile, payments] = await Promise.all([api('/api/account'), api('/api/account/payments')]);
      state.user = profile.user;
      if (state.accountTab === 'profile') {
        target.innerHTML = `<div class="panel"><h2>Profile details</h2><p>Manage the personal details attached to your member account.</p><div class="rw-profile-avatar-line">${avatarHtml(state.user.avatarId,66)}<div><strong>Your public community avatar</strong><p class="small-note">Shown beside route reviews and leaderboard entries.</p><button type="button" class="btn btn-light btn-sm" data-action="choose-avatar">Choose from 100 avatars</button></div></div><form id="profile-form" class="form-grid"><div class="form-field full"><label>Display name</label><input class="field" name="name" value="${escapeHtml(state.user.name)}" required minlength="2" maxlength="80"></div><div class="form-field full"><label>Email address</label><input class="field" value="${escapeHtml(state.user.email)}" disabled><small>Email changes are not self-service yet, to avoid accidentally losing account access.</small></div><div class="form-field full"><label>Account status</label><div><span class="status">${state.user.emailVerified ? 'Email verified' : 'Email not verified'}</span> <span class="status">${escapeHtml(state.user.status)}</span></div></div><div class="form-actions form-field full"><button class="btn btn-primary" type="submit">Save profile</button></div></form></div>
          <div class="panel"><h2>Change password</h2><p>Use a unique passphrase of at least 12 characters.</p><form id="password-form" class="form-grid"><div class="form-field full"><label>Current password</label><input class="field" type="password" name="currentPassword" required autocomplete="current-password"></div><div class="form-field full"><label>New password</label><input class="field" type="password" name="newPassword" minlength="12" maxlength="128" required autocomplete="new-password"></div><div class="form-actions form-field full"><button class="btn btn-primary" type="submit">Update password</button></div></form></div>`;
      } else if (state.accountTab === 'payments') {
        target.innerHTML = `<div class="panel"><h2>Your payment history</h2><p>Donations and membership payments recorded after Stripe confirms them.</p>${payments.payments.length ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Details</th><th>Status</th><th>Amount</th></tr></thead><tbody>${payments.payments.map(p => `<tr><td>${date(p.createdAt)}</td><td>${escapeHtml(p.type)}</td><td>${escapeHtml(p.description || '—')}</td><td><span class="status ${statusClass(p.status)}">${escapeHtml(p.status)}</span></td><td><strong>${money(p.amountCents, p.currency)}</strong>${p.amountRefundedCents > 0 ? `<small>Refunded ${money(p.amountRefundedCents, p.currency)}</small>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty-state">No payments have been recorded for this account yet.</div>'}</div>`;
      } else if (state.accountTab === 'reputation') {
        const [mine, board] = await Promise.all([api('/api/community/my-reviews'), api('/api/community/leaderboard')]);
        const me = board.currentUser || board.leaderboard.find((item)=>item.id===state.user.id) || {rank:'—',points:0,level:'Newcomer',reviewCount:0,helpfulCount:0};
        target.innerHTML = `<div class="panel"><div class="rw-my-reputation">${avatarHtml(state.user.avatarId,76)}<div><span class="section-kicker">Your community standing</span><h2>${escapeHtml(me.level)} · ${me.points.toLocaleString()} points</h2><p>Rank ${me.rank || 'not yet ranked'} · ${me.reviewCount} published reviews · ${me.helpfulCount} helpful votes</p></div><button class="btn btn-light btn-sm" data-action="choose-avatar">Change avatar</button></div></div><div class="panel"><h2>My route reviews</h2>${mine.reviews.length?`<div class="table-wrap"><table><thead><tr><th>Route</th><th>Rating</th><th>Status</th><th>Updated</th></tr></thead><tbody>${mine.reviews.map(r=>`<tr><td><button class="btn btn-light btn-sm" data-review-route="${escapeHtml(r.routeKey)}" data-route-name="${escapeHtml(r.routeName)}" data-route-country="${escapeHtml(r.country)}" data-route-region="${escapeHtml(r.region)}">${escapeHtml(r.routeName)} · View / edit</button><small>${escapeHtml(r.country)} · ${escapeHtml(r.region)}</small></td><td>${reviewStars(r.rating)}</td><td><span class="status ${statusClass(r.status)}">${escapeHtml(r.status)}</span></td><td>${date(r.updatedAt)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty-state">You have not reviewed a route yet. Open a country guide and choose a regional route to leave your first review.</div>'}</div><div class="panel"><h2>Ranking rules</h2><p>10 points per published route review and 2 points per unique helpful vote. Pending or hidden reviews and supporter payments do not count.</p><button class="btn btn-primary" data-nav="leaderboard">View community leaderboard</button></div>`;
      } else {
        const user = state.user;
        const hasLegacySubscription = Boolean(user.hasLegacySubscription || user.stripeSubscriptionId || user.subscriptionStatus || user.subscriptionPlan || user.subscriptionCurrentPeriodEnd);
        const passActive = Boolean(user.supporterPassActive);
        const adminAccess = user.role === 'ADMIN';
        const legacyActive = ['active', 'trialing'].includes(user.subscriptionStatus);
        const legacyDetails = hasLegacySubscription ? `<section class="panel panel-nested"><h3>Existing subscription details</h3><div class="metric-grid two-column-grid"><div class="metric-card"><small>Legacy subscription status</small><strong class="membership-status">${escapeHtml(user.subscriptionStatus || 'Unavailable')}</strong><span>${escapeHtml(user.subscriptionPlan || 'Plan not reported')}</span></div><div class="metric-card"><small>Subscription period end</small><strong class="membership-date">${date(user.subscriptionCurrentPeriodEnd)}</strong></div></div>${['active','trialing','past_due'].includes(user.subscriptionStatus) && state.paymentsEnabled ? '<button class="btn btn-light" data-action="billing-portal">Manage or cancel existing subscription ↗</button>' : ''}</section>` : '';
        const passDetails = passActive ? `<div class="notice success"><strong>Supporter Pass status: Active</strong><div>Access expiry date: <strong>${date(user.supporterAccessUntil)}</strong></div><div>Payment type: One-time purchase</div><div>Automatic renewal: No</div></div><p>Your one-time Supporter Pass unlocks the complete Roamwise planner for 12 calendar months. You will not be charged automatically.</p>` : `<div class="notice ${adminAccess || legacyActive ? 'success' : 'warning'}"><strong>Supporter Pass status: ${adminAccess ? 'Not required · Administrator access' : legacyActive ? 'Not required · Existing subscription access' : user.supporterAccessUntil ? 'Inactive · expired' : 'Inactive'}</strong>${adminAccess ? '<div>Administrator access provides full planner access.</div>' : ''}${!adminAccess && user.supporterAccessUntil ? `<div>Previous access expired: ${date(user.supporterAccessUntil)}</div>` : ''}</div>${!adminAccess && !legacyActive ? '<p>Your account has no active Supporter Pass. Purchase a one-time Pass to unlock full planner access for 12 calendar months. There is no automatic renewal.</p>' : ''}`;
        target.innerHTML = `<div class="panel"><h2>Your Supporter Access</h2>${passDetails}${legacyDetails}<button class="btn btn-primary btn-spaced-top" data-nav="support">View Supporter Pass options</button></div>`;
      }
    } catch (error) { target.innerHTML = `<div class="notice warning">${escapeHtml(error.message)}</div>`; }
  }

  function costEntryTable(entries){return entries.length?`<div class="table-wrap"><table><thead><tr><th>Category</th><th>Item</th><th>Price</th><th>Unit</th><th>Observed</th><th>Source</th><th>Actions</th></tr></thead><tbody>${entries.map(entry=>`<tr><td>${escapeHtml(entry.category)}</td><td>${escapeHtml(entry.item)}</td><td>${escapeHtml(entry.currency)} ${Number(entry.amount).toFixed(2)}</td><td>${escapeHtml(entry.unit)}</td><td>${date(entry.observedAt)}</td><td>${escapeHtml(entry.sourceReference)}</td><td><div class="admin-actions"><button type="button" class="btn btn-light btn-sm" data-cost-edit-entry="${escapeHtml(entry.id)}">Edit</button><button type="button" class="btn btn-danger btn-sm" data-cost-delete-entry="${escapeHtml(entry.id)}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty-state">No manual entries yet.</div>';}

  function costDatasetManagerHtml(dataset){
    const entries=dataset?.entries||[];
    return `<section class="panel"><div class="admin-toolbar"><div><h2>${dataset?'Edit location':'Add country or city'}</h2><p>Drafts are private. Published prices include source references and observation dates.</p></div>${dataset?`<button type="button" class="btn btn-danger btn-sm" data-cost-delete-dataset="${escapeHtml(dataset.id)}">Delete location</button>`:''}</div><form id="cost-dataset-form" class="form-grid"><input type="hidden" name="datasetId" value="${escapeHtml(dataset?.id||'')}"><div class="form-field"><label>Country</label><input class="field" name="country" required maxlength="100" value="${escapeHtml(dataset?.country||'')}"></div><div class="form-field"><label>Country slug</label><input class="field" name="countrySlug" required maxlength="100" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value="${escapeHtml(dataset?.countrySlug||'')}"></div><div class="form-field"><label>City (optional)</label><input class="field" name="city" maxlength="100" value="${escapeHtml(dataset?.city||'')}"></div><div class="form-field"><label>Default currency (ISO 4217)</label><input class="field" name="defaultCurrency" required minlength="3" maxlength="3" value="${escapeHtml(dataset?.defaultCurrency||'EUR')}"></div><div class="form-field full"><label class="checkbox-label"><input type="checkbox" name="published" value="yes" ${dataset?.published?'checked':''}> Publish this location to visitors</label></div><div class="form-actions form-field full"><button class="btn btn-primary" type="submit">${dataset?'Save location':'Create location'}</button><button class="btn btn-light" type="button" data-cost-clear>Clear</button></div></form></section>${dataset?`<section class="panel"><h2>Price entry</h2><p>Each manual value requires currency, unit, source reference and observation date. Editing an entry returns the dataset to draft for review.</p><form id="cost-entry-form" class="form-grid"><input type="hidden" name="entryId"><div class="form-field"><label>Category</label><select class="select-field" name="category" required>${['Restaurants','Groceries','Transport','Accommodation','Utilities','Entertainment','Other'].map(category=>`<option>${category}</option>`).join('')}</select></div><div class="form-field"><label>Item</label><input class="field" name="item" required maxlength="160"></div><div class="form-field"><label>Amount</label><input class="field" name="amount" type="number" min="0.01" step="0.01" required></div><div class="form-field"><label>Currency</label><input class="field" name="currency" required minlength="3" maxlength="3" value="${escapeHtml(dataset.defaultCurrency)}"></div><div class="form-field"><label>Unit / quantity</label><input class="field" name="unit" required maxlength="80" placeholder="per meal, per kg, per month"></div><div class="form-field"><label>Observed date</label><input class="field" name="observedAt" type="date" required value="${new Date().toISOString().slice(0,10)}"></div><div class="form-field full"><label>Source reference (URL or citation)</label><input class="field" name="sourceReference" required minlength="3" maxlength="500"></div><div class="form-actions form-field full"><button class="btn btn-primary" type="submit">Save entry</button><button class="btn btn-light" type="button" data-cost-entry-clear>Clear</button></div></form>${costEntryTable(entries)}</section>`:''}`;
  }

  async function loadCostOfLivingAdmin(selectedId=state.costDatasetId||''){
    const target=document.getElementById('admin-content');if(!target||!state.user||state.user.role!=='ADMIN')return;
    target.innerHTML='<div class="loader">Loading manual cost datasets…</div>';
    try{const result=await api('/api/cost-of-living/admin/datasets');state.costAdminDatasets=result.datasets||[];const dataset=state.costAdminDatasets.find(row=>row.id===selectedId)||null;state.costDatasetId=dataset?.id||'';target.innerHTML=`<div class="filters"><label class="form-field">Select location<select class="select-field" id="cost-dataset-select"><option value="">New location</option>${state.costAdminDatasets.map(row=>`<option value="${escapeHtml(row.id)}" ${row.id===dataset?.id?'selected':''}>${escapeHtml(row.country)}${row.city?` · ${escapeHtml(row.city)}`:''}${row.published?' · Published':' · Draft'}</option>`).join('')}</select></label></div>${costDatasetManagerHtml(dataset)}`;}
    catch(error){target.innerHTML=`<div class="notice warning">${escapeHtml(error.message)}</div>`;}
  }

  async function loadAdminTab() {
    if (!state.user || state.user.role !== 'ADMIN') return;
    const target = document.getElementById('admin-content');
    if (!target) return;
    target.innerHTML = '<div class="loader">Loading administrator data…</div>';
    try {
      if (state.adminTab === 'overview') {
        const data = await api('/api/admin/overview');
        target.innerHTML = `<div class="metric-grid"><div class="metric-card"><small>Members</small><strong>${data.stats.users}</strong><span>${data.stats.verified} verified email(s)</span></div><div class="metric-card"><small>Active subscriptions</small><strong>${data.stats.activeSubs}</strong><span>Current Stripe status</span></div><div class="metric-card"><small>Successful payments</small><strong>${data.stats.succeededPayments}</strong><span>${money(data.stats.succeededAmountCents)} recorded</span></div><div class="metric-card"><small>Pending payments</small><strong>${data.stats.pendingPayments}</strong><span>Awaiting final webhook status</span></div></div><div class="panel"><h2>Donation overview</h2><div class="metric-grid two-column-grid"><div class="metric-card"><small>Successful donations</small><strong>${money(data.stats.donationAmountCents)}</strong><span>${data.stats.donationCount} recorded donation(s)</span></div><div class="metric-card"><small>Payment configuration</small><strong>${state.paymentsEnabled ? 'Enabled' : 'Disabled'}</strong><span>${state.paymentsEnabled ? 'Stripe checkout available' : 'Add Stripe keys to .env'}</span></div></div></div><div class="panel"><div class="admin-toolbar"><div><h2>Recent payment activity</h2><p>Latest 8 database records.</p></div><button class="btn btn-light btn-sm" data-admin-tab="payments">View all payments</button></div>${paymentTable(data.recentPayments || [])}</div>`;
      } else if (state.adminTab === 'users') {
        const data = await api('/api/admin/users');
        target.innerHTML = `<div class="admin-toolbar"><div><h2>Member accounts</h2><p>Up to 250 newest accounts. Suspension prevents sign-in and API access.</p></div><input class="field" id="admin-user-search" placeholder="Search name or email…"></div><div id="admin-users-table">${userTable(data.users)}</div>`;
      } else if (state.adminTab === 'payments') {
        const data = await api('/api/admin/payments');
        target.innerHTML = `<div class="admin-toolbar"><div><h2>Payment ledger</h2><p>Successful, pending, failed and refunded records.</p></div><a class="btn btn-primary btn-sm" href="/api/admin/payments.csv">Export CSV ↓</a></div><div class="table-wrap"><table><thead><tr><th>Date</th><th>Member / donor</th><th>Type</th><th>Description</th><th>Status</th><th>Amount</th></tr></thead><tbody>${(data.payments || []).map(p => `<tr><td>${date(p.createdAt)}</td><td><strong>${escapeHtml(p.user?.name || 'Guest / deleted user')}</strong><small>${escapeHtml(p.donorEmail || p.user?.email || '—')}</small></td><td>${escapeHtml(p.type)}</td><td>${escapeHtml(p.description || '—')}</td><td><span class="status ${statusClass(p.status)}">${escapeHtml(p.status)}</span></td><td><strong>${money(p.amountCents, p.currency)}</strong>${p.amountRefundedCents > 0 ? `<small>Refunded ${money(p.amountRefundedCents, p.currency)}</small>` : ''}</td></tr>`).join('') || '<tr><td colspan="6">No payments recorded.</td></tr>'}</tbody></table></div><p class="small-note spaced-top">Use Stripe Dashboard for refunds, disputes and payout reconciliation. This ledger is a local record populated from signed Stripe webhooks; it is not accounting or bank-settlement proof.</p>`;
      } else if (state.adminTab === 'guides') {
        const data = await api('/api/admin/guides');
        state.adminCache.guides = data.guides;
        target.innerHTML = `<div class="admin-toolbar"><div><h2>Country guide library</h2><p>${data.guides.length} total entries, including unpublished guides.</p></div><button class="btn btn-primary btn-sm" data-action="new-guide">+ Add country</button></div><div class="table-wrap"><table><thead><tr><th>Country</th><th>Region</th><th>Budget feel</th><th>Published</th><th>Updated</th><th>Actions</th></tr></thead><tbody>${data.guides.map(g => `<tr><td><strong>${escapeHtml(g.flag)} ${escapeHtml(g.country)}</strong><small>${escapeHtml(g.capital)}</small></td><td>${escapeHtml(g.region)}</td><td>${escapeHtml(g.budgetLevel)}</td><td><span class="status ${g.published ? '' : 'suspended'}">${g.published ? 'Live' : 'Hidden'}</span></td><td>${date(g.updatedAt)}</td><td><div class="admin-actions"><button class="btn btn-light btn-sm" data-edit-guide="${escapeHtml(g.id)}">Edit</button>${g.published ? `<button class="btn btn-danger btn-sm" data-unpublish="${escapeHtml(g.id)}">Hide</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>`;
      } else if (state.adminTab === 'costs') {
        loadCostOfLivingAdmin();
      } else if (state.adminTab === 'community') {
        loadCommunityAdmin();
      } else if (state.adminTab === 'audit') {
        const data = await api('/api/admin/audit');
        target.innerHTML = `<div class="panel"><h2>Administrator audit log</h2><p>Records of account and guide changes performed through this console.</p><div class="table-wrap"><table><thead><tr><th>Time</th><th>Action</th><th>Target</th><th>Details</th><th>Admin ID</th></tr></thead><tbody>${data.logs.map(log => `<tr><td>${date(log.createdAt)}</td><td><strong>${escapeHtml(log.action)}</strong></td><td>${escapeHtml(log.targetType)}<small>${escapeHtml(log.targetId)}</small></td><td>${escapeHtml(JSON.stringify(log.details || {}))}</td><td>${escapeHtml(log.adminId.slice(0, 9))}…</td></tr>`).join('') || '<tr><td colspan="5">No audit records yet.</td></tr>'}</tbody></table></div></div>`;
      }
    } catch (error) { target.innerHTML = `<div class="notice warning">${escapeHtml(error.message)}</div>`; }
  }

  function paymentTable(payments) {
    return `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Donor</th><th>Type</th><th>Status</th><th>Amount</th></tr></thead><tbody>${payments.map(p => `<tr><td>${date(p.createdAt)}</td><td><strong>${escapeHtml(p.user?.name || 'Guest')}</strong><small>${escapeHtml(p.donorEmail || p.user?.email || '—')}</small></td><td>${escapeHtml(p.type)}</td><td><span class="status ${statusClass(p.status)}">${escapeHtml(p.status)}</span></td><td><strong>${money(p.amountCents, p.currency)}</strong>${p.amountRefundedCents > 0 ? `<small>Refunded ${money(p.amountRefundedCents, p.currency)}</small>` : ''}</td></tr>`).join('') || '<tr><td colspan="5">No payment activity yet.</td></tr>'}</tbody></table></div>`;
  }

  function userTable(users) {
    return `<div class="table-wrap"><table><thead><tr><th>Member</th><th>Joined</th><th>Role</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead><tbody>${users.map(u => `<tr data-user-row="${escapeHtml(u.id)}"><td><strong>${escapeHtml(u.name)}</strong><small>${escapeHtml(u.email)}</small></td><td>${date(u.createdAt)}</td><td>${escapeHtml(u.role)}</td><td><span class="status ${u.emailVerified ? '' : 'pending'}">${u.emailVerified ? 'Verified' : 'Unverified'}</span></td><td><span class="status ${statusClass(u.status)}">${escapeHtml(u.status)}</span></td><td><div class="admin-actions">${u.status === 'ACTIVE' ? `<button class="btn btn-danger btn-sm" data-user-status="${escapeHtml(u.id)}" data-value="SUSPENDED">Suspend</button>` : `<button class="btn btn-light btn-sm" data-user-status="${escapeHtml(u.id)}" data-value="ACTIVE">Restore</button>`}${u.role === 'ADMIN' ? `<button class="btn btn-light btn-sm" data-user-role="${escapeHtml(u.id)}" data-value="USER">Demote</button>` : `<button class="btn btn-light btn-sm" data-user-role="${escapeHtml(u.id)}" data-value="ADMIN">Make admin</button>`}</div></td></tr>`).join('') || '<tr><td colspan="6">No accounts found.</td></tr>'}</tbody></table></div>`;
  }

  async function checkout(kind, amountCents) {
    if (!state.user) { openAuth('signin'); toast('Create a free account or sign in before checkout.'); return; }
    try {
      if (kind === 'donation' && state.paypalDonationsEnabled) {
        const data = await api('/api/payments/paypal/donation-order', { method: 'POST', body: { amountCents } });
        if (data.approvalUrl) location.assign(data.approvalUrl);
        return;
      }
      const payload = kind === 'donation' ? { kind, amountCents } : kind === 'supporter_pass' ? { kind, amountCents } : { kind };
      const data = await api('/api/payments/checkout', { method: 'POST', body: payload });
      if (data.checkoutUrl) location.assign(data.checkoutUrl);
    } catch (error) { toast(error.message, true); throw error; }
  }

  async function initialize() {
    await getCsrf();
    try {
      const [me, guides, config, siteConfig] = await Promise.all([api('/api/auth/me'), api('/api/guides'), api('/api/payments/config'), api('/api/site-config')]);
      state.user = me.user; state.guides = guides.guides; state.paymentsEnabled = config.paymentsEnabled; state.paypalDonationsEnabled = Boolean(config.paypalDonationsEnabled || siteConfig.paypalDonationsEnabled); state.turnstileSiteKey=siteConfig.turnstileSiteKey||''; state.supportEmail=siteConfig.supportEmail||'';
      state.membership.monthlyAmountCents = config.monthlyAmountCents;
      state.membership.yearlyAmountCents = config.yearlyAmountCents;
    } catch (error) { console.error(error); }
    parseHash();

    const params = new URLSearchParams(location.search);
    if (params.get('verify')) {
      try { await api('/api/auth/verify-email', { method: 'POST', body: { token: params.get('verify') } }); toast('Your email has been verified.'); }
      catch (error) { toast(error.message, true); }
      history.replaceState(null, '', location.pathname + location.hash);
    }
    if (params.get('reset')) {
      state.modal = { type: 'auth', mode: 'reset', token: params.get('reset') }; render();
    }
    try { const costData=await api('/api/cost-of-living/published'); state.costDatasets=costData.datasets||[]; } catch { state.costDatasets=[]; }
    if (params.get('payment') === 'success') { toast('Thank you. Your payment is being confirmed by the payment provider.'); history.replaceState(null, '', location.pathname + location.hash); }
    if (params.get('payment') === 'cancelled') { toast('Checkout cancelled. No payment was completed.'); history.replaceState(null, '', location.pathname + location.hash); }
    if (params.get('paypal') === 'return') {
      const orderId = params.get('token');
      try {
        if (!state.user) throw new Error('Sign in to the same Roamwise account to finish your PayPal donation.');
        if (!orderId) throw new Error('PayPal did not return a donation order.');
        await api('/api/payments/paypal/capture-donation', { method: 'POST', body: { orderId } });
        toast('Thank you for supporting Roamwise through PayPal.');
      } catch (error) { toast(error.message, true); }
      history.replaceState(null, '', location.pathname + location.hash);
    }
    if (params.get('paypal') === 'cancelled') { toast('PayPal donation cancelled. No payment was completed.'); history.replaceState(null, '', location.pathname + location.hash); }
  }

  document.addEventListener('click', async (event) => {
    const consentChoice = event.target.closest('[data-cookie-consent]');
    if (consentChoice) {
      state.cookieConsent = consentChoice.dataset.cookieConsent;
      state.showCookieConsent = false;
      try { localStorage.setItem('roamwise-cookie-consent', state.cookieConsent); } catch {}
      render();
      return;
    }
    if (event.target.closest('[data-cookie-manage]')) { state.showCookieConsent = true; render(); return; }
    const nav = event.target.closest('[data-nav]');
    if (nav) { event.preventDefault(); const target=nav.dataset.nav;if(target==='signin'||target==='signup'){openAuth(target);return;}navigate(target); return; }
    const openThread = event.target.closest('[data-open-thread]'); if(openThread){navigate('thread',openThread.dataset.openThread);return;}
    const reportTopic = event.target.closest('[data-report-topic]'); if(reportTopic){state.reportTarget={targetType:'TOPIC',targetId:reportTopic.dataset.reportTopic,targetUrl:`${location.origin}/forum/${reportTopic.dataset.reportTopic}`};navigate('report');return;}
    const reportReply = event.target.closest('[data-report-reply]'); if(reportReply){state.reportTarget={targetType:'REPLY',targetId:reportReply.dataset.reportReply,targetUrl:location.href};navigate('report');return;}
    const starChoice=event.target.closest('[data-star-value]');if(starChoice){const form=starChoice.closest('#route-review-form');const value=Number(starChoice.dataset.starValue);if(form&&value>=1&&value<=5){state.reviewRating=value;const hidden=form.querySelector('input[name=rating]');if(hidden)hidden.value=String(value);form.querySelectorAll('[data-star-value]').forEach((button)=>{const n=Number(button.dataset.starValue);button.setAttribute('aria-checked',String(n===value));const icon=button.querySelector('span[aria-hidden="true"]');if(icon){icon.textContent=n<=value?'★':'☆';icon.style.color=n<=value?'#e6a824':'#c5cfc4';}});}return;}
    const reviewRoute = event.target.closest('[data-review-route]');
    if(reviewRoute){state.reviewRoute={routeKey:reviewRoute.dataset.reviewRoute,routeName:reviewRoute.dataset.routeName,country:reviewRoute.dataset.routeCountry,region:reviewRoute.dataset.routeRegion,stops:reviewRoute.dataset.routeStops};state.routeReviewData=null;state.reviewRating=5;navigate('route-reviews',state.reviewRoute.routeKey);return;}
    const avatarCategory = event.target.closest('[data-avatar-category]');
    if(avatarCategory){state.avatarCategory=avatarCategory.dataset.avatarCategory;render();return;}
    const avatarChoice = event.target.closest('[data-avatar-select]');
    if(avatarChoice){try{const updated=await api('/api/account',{method:'PATCH',body:{avatarId:avatarChoice.dataset.avatarSelect}});state.user=updated.user;state.modal=null;render();if(state.page==='account')loadAccount();toast('Your new Roamwise avatar is saved.');}catch(e){toast(e.message,true);}return;}
    const helpfulVote = event.target.closest('[data-helpful-review]');
    if(helpfulVote){try{await api(`/api/community/reviews/${encodeURIComponent(helpfulVote.dataset.helpfulReview)}/helpful`,{method:'POST',body:{}});toast('Marked helpful — thank you.');if(state.page==='route-reviews')loadRouteReviews(state.slug);if(state.page==='leaderboard')loadLeaderboard();}catch(e){toast(e.message,true);}return;}
    const guide = event.target.closest('[data-guide]');
    if (guide) { navigate('guide', guide.dataset.guide); return; }
    const planCountry = event.target.closest('[data-plan-country]');
    if (planCountry) { state.plannerPrefill=planCountry.dataset.planCountry; state.plannerDraft=[]; if(!state.user){openAuth('signup');toast('Create an account to begin your trip plan.');return;} navigate('planner'); return; }
    const supportAmount = event.target.closest('[data-supporter-amount]');
    if (supportAmount) { checkout('supporter_pass',Number(supportAmount.dataset.supporterAmount)).catch(()=>{}); return; }
    const useBasket = event.target.closest('[data-use-basket]');
    if (useBasket) { const input=document.getElementById('packed-food'); if(input) input.value=useBasket.dataset.useBasket; toast('Sample grocery basket added to your budget.'); return; }
    const removeDraft = event.target.closest('[data-remove-draft]');
    if (removeDraft) { state.plannerDraft.splice(Number(removeDraft.dataset.removeDraft),1); render(); return; }
    const printSaved = event.target.closest('[data-print-trip]');
    if (printSaved) { const trip=state.plannerSaved.find(t=>t.id===printSaved.dataset.printTrip); if(trip) printTripReport(trip); return; }
    const deleteSaved = event.target.closest('[data-delete-trip]');
    if (deleteSaved) { if(!confirm('Delete this saved trip report from your account?')) return; try{await api(`/api/trips/${deleteSaved.dataset.deleteTrip}`,{method:'DELETE',body:{}});await loadPlannerTrips();toast('Trip report deleted.');}catch(e){toast(e.message,true);} return; }
    const accountTab = event.target.closest('[data-account-tab]');
    if (accountTab) { state.accountTab = accountTab.dataset.accountTab; render(); loadAccount(); return; }
    const adminTab = event.target.closest('[data-admin-tab]');
    if (adminTab) { state.adminTab = adminTab.dataset.adminTab; render(); loadAdminTab(); return; }
    if(event.target.closest('[data-cost-refresh]')){loadCostOfLivingAdmin(state.costDatasetId);return;}
    if(event.target.closest('[data-cost-clear]')){state.costDatasetId='';loadCostOfLivingAdmin('');return;}
    if(event.target.closest('[data-cost-entry-clear]')){document.getElementById('cost-entry-form')?.reset();const id=document.querySelector('#cost-entry-form [name="entryId"]');if(id)id.value='';return;}
    const editCostEntry=event.target.closest('[data-cost-edit-entry]');if(editCostEntry){const dataset=state.costAdminDatasets?.find(item=>item.id===state.costDatasetId);const entry=dataset?.entries?.find(item=>item.id===editCostEntry.dataset.costEditEntry);const form=document.getElementById('cost-entry-form');if(entry&&form){for(const [key,value] of Object.entries(entry)){const input=form.elements.namedItem(key);if(input)input.value=key==='observedAt'?new Date(value).toISOString().slice(0,10):value;}const id=form.elements.namedItem('entryId');if(id)id.value=entry.id;form.scrollIntoView({behavior:'smooth',block:'center'});}return;}
    const deleteCostEntry=event.target.closest('[data-cost-delete-entry]');if(deleteCostEntry){if(!confirm('Delete this manually maintained cost entry?'))return;try{await api(`/api/cost-of-living/admin/entries/${encodeURIComponent(deleteCostEntry.dataset.costDeleteEntry)}`,{method:'DELETE',body:{}});toast('Cost entry deleted.');await loadCostOfLivingAdmin(state.costDatasetId);}catch(error){toast(error.message,true);}return;}
    const deleteCostDataset=event.target.closest('[data-cost-delete-dataset]');if(deleteCostDataset){if(!confirm('Delete this cost dataset and all its entries? This cannot be undone.'))return;try{await api(`/api/cost-of-living/admin/datasets/${encodeURIComponent(deleteCostDataset.dataset.costDeleteDataset)}`,{method:'DELETE',body:{}});state.costDatasetId='';toast('Cost dataset deleted.');await loadCostOfLivingAdmin('');}catch(error){toast(error.message,true);}return;}
    const donationAmount = event.target.closest('[data-donation-amount]');
    if (donationAmount) { state.selectedDonation = Number(donationAmount.dataset.donationAmount); render(); if (state.modal?.type === 'donate') state.modal = { type: 'donate' }; return; }
    const edit = event.target.closest('[data-edit-guide]');
    if (edit) { const g = (state.adminCache.guides || []).find(x => x.id === edit.dataset.editGuide); if (g) { state.modal = { type: 'edit-guide', guide: g }; render(); } return; }
    const hide = event.target.closest('[data-unpublish]');
    if (hide) { if (!confirm('Hide this guide from the public country library? It will remain in the database.')) return; try { await api(`/api/admin/guides/${hide.dataset.unpublish}`, { method: 'DELETE', body: {} }); toast('Guide hidden.'); const refreshed = await api('/api/guides'); state.guides = refreshed.guides; loadAdminTab(); } catch (e) { toast(e.message, true); } return; }
    const userStatus = event.target.closest('[data-user-status]');
    if (userStatus) { const action = userStatus.dataset.value === 'SUSPENDED' ? 'suspend' : 'restore'; if (!confirm(`Are you sure you want to ${action} this account?`)) return; try { await api(`/api/admin/users/${userStatus.dataset.userStatus}`, { method: 'PATCH', body: { status: userStatus.dataset.value } }); toast(`Account ${action}ed.`); loadAdminTab(); } catch (e) { toast(e.message, true); } return; }
    const userRole = event.target.closest('[data-user-role]');
    if (userRole) { const promote = userRole.dataset.value === 'ADMIN'; if (!confirm(promote ? 'Give this user full administrator access?' : 'Remove this user’s administrator access?')) return; try { await api(`/api/admin/users/${userRole.dataset.userRole}`, { method: 'PATCH', body: { role: userRole.dataset.value } }); toast('Account role updated.'); loadAdminTab(); } catch (e) { toast(e.message, true); } return; }
    const moderation=event.target.closest('[data-moderate-topic],[data-moderate-reply],[data-moderate-review],[data-moderate-contact],[data-moderate-report]');
    if(moderation){const d=moderation.dataset;let url='';if(d.moderateTopic)url=`/api/admin/community/topics/${d.moderateTopic}`;else if(d.moderateReply)url=`/api/admin/community/replies/${d.moderateReply}`;else if(d.moderateReview)url=`/api/admin/community/reviews/${d.moderateReview}`;else if(d.moderateContact)url=`/api/admin/community/contacts/${d.moderateContact}`;else url=`/api/admin/community/reports/${d.moderateReport}`;try{await api(url,{method:'PATCH',body:{status:d.value}});toast('Community item updated.');loadAdminTab();}catch(e){toast(e.message,true);}return;}
    const checkoutButton = event.target.closest('[data-checkout]');
    if (checkoutButton) { checkout(checkoutButton.dataset.checkout).catch(() => {}); return; }
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'signin') { openAuth('signin'); return; }
    if (action === 'signup') { openAuth('signup'); return; }
    if (action === 'donate') { openDonate(); return; }
    if (action === 'new-topic') { if(!state.user){openAuth('signin');toast('Sign in to start a community discussion.');return;} state.modal={type:'new-topic'};render();return; }
    if (action === 'billing-portal') { try { const data = await api('/api/payments/portal', { method: 'POST', body: {} }); location.assign(data.portalUrl); } catch (e) { toast(e.message, true); } return; }
    if (action === 'close') { closeModal(); return; }
    if (action === 'backdrop' && event.target.classList.contains('modal-backdrop')) { closeModal(); return; }
    if (action === 'menu') { state.menuOpen = !state.menuOpen; render(); return; }
    if (action === 'choose-avatar') { if(!state.user){openAuth('signin');return;}state.avatarCategory='All';state.modal={type:'avatar-picker'};render();return; }
    if (action === 'clear-filters') { state.search = ''; state.region = 'All regions'; render(); return; }
    if (action === 'logout') { try { await api('/api/auth/logout', { method: 'POST', body: {} }); state.user = null; await getCsrf(); navigate('home'); toast('You have signed out.'); } catch (e) { toast(e.message, true); } return; }
    if (action === 'new-guide') { state.modal = { type: 'edit-guide', guide: { region: 'Europe', published: true, flag: '🌍', highlights: [], frugalTips: [] } }; render(); return; }
    if (action === 'clear-draft') { state.plannerDraft=[]; render(); return; }
    if (action === 'save-trip') { try { const meta=plannerMetaValues(); if(!meta.origin) throw new Error('Enter your starting city or airport.'); if(!state.plannerDraft.length) throw new Error('Add at least one country segment.'); if(meta.startDate && meta.endDate && meta.endDate<meta.startDate) throw new Error('Return date must be after departure date.'); const payload={...meta,legs:state.plannerDraft,totalCents:Math.round(tripTotals({...meta,legs:state.plannerDraft}).total*100)}; await api('/api/trips',{method:'POST',body:payload}); state.plannerDraft=[]; state.plannerMeta=meta; render(); await loadPlannerTrips(); toast('Private trip report saved to your account.'); } catch(e){toast(e.message,true);} return; }
    if (action === 'print-draft') { const meta=plannerMetaValues(); if(!state.plannerDraft.length){toast('Add at least one country segment first.',true);return;} printTripReport({...meta,legs:state.plannerDraft,createdAt:new Date().toISOString()}); return; }
  });

  document.addEventListener('input', (event) => {
    if (event.target.id === 'guide-search') { state.search = event.target.value; const pos = event.target.selectionStart; render(); const input = document.getElementById('guide-search'); input?.focus(); input?.setSelectionRange(pos, pos); }
    if (event.target.id === 'admin-user-search') {
      const q = event.target.value.toLowerCase();
      document.querySelectorAll('[data-user-row]').forEach(row => row.style.display = row.innerText.toLowerCase().includes(q) ? '' : 'none');
    }
  });
  document.addEventListener('change', (event) => {
    if (event.target.id === 'guide-region') { state.region = event.target.value; render(); }
    if (event.target.id === 'planner-country') { const el=document.getElementById('route-options'); if(el) el.innerHTML=routeChoicesHtml(event.target.value); state.plannerPrefill=event.target.value; const panel=document.getElementById('cost-of-living-panel'); if(panel) panel.innerHTML=manualCostPanel(event.target.value); loadPublishedCosts(event.target.value); }
    if (event.target.id === 'cost-dataset-select') { state.costDatasetId=event.target.value; loadCostOfLivingAdmin(state.costDatasetId); }
  });
  document.addEventListener('input', (event) => { if(['trip-title','trip-origin','trip-travellers','trip-start','trip-end','trip-contingency'].includes(event.target.id)) state.plannerMeta=plannerMetaValues(); });

  document.addEventListener('submit', async (event) => {
    const form = event.target;
    if (!form.matches('form')) return;
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    const submit = form.querySelector('[type="submit"]');
    if (submit) { submit.disabled = true; submit.textContent = 'Please wait…'; }
    try {
      if (form.id === 'cost-dataset-form') {
        const datasetId=values.datasetId;
        const body={country:values.country,countrySlug:values.countrySlug,city:values.city||null,defaultCurrency:values.defaultCurrency,published:form.querySelector('[name="published"]').checked};
        const result=datasetId?await api(`/api/cost-of-living/admin/datasets/${encodeURIComponent(datasetId)}`,{method:'PATCH',body}):await api('/api/cost-of-living/admin/datasets',{method:'POST',body});
        state.costDatasetId=result.dataset.id;toast('Cost location saved.');await loadCostOfLivingAdmin(state.costDatasetId);
      } else if (form.id === 'cost-entry-form') {
        const datasetId=state.costDatasetId;if(!datasetId)throw new Error('Select or create a location first.');
        const body={category:values.category,item:values.item,amount:Number(values.amount),currency:values.currency,unit:values.unit,sourceReference:values.sourceReference,observedAt:values.observedAt};
        if(values.entryId)await api(`/api/cost-of-living/admin/entries/${encodeURIComponent(values.entryId)}`,{method:'PATCH',body});
        else await api(`/api/cost-of-living/admin/datasets/${encodeURIComponent(datasetId)}/entries`,{method:'POST',body});
        toast('Cost entry saved.');await loadCostOfLivingAdmin(datasetId);
      } else if (form.id === 'contact-form') {
        await api('/api/community/contact',{method:'POST',body:{...values,privacyAcknowledged:values.privacyAcknowledged==='yes',turnstileToken:values['cf-turnstile-response']||''}});
        form.reset(); if(submit){submit.disabled=false;submit.textContent='Send message ↗';} const widget=form.querySelector('.cf-turnstile');if(widget?.dataset.widgetId&&window.turnstile){try{window.turnstile.reset(widget.dataset.widgetId);}catch{}} toast('Message submitted. Thank you for contacting Roamwise.');
      } else if (form.id === 'topic-form') {
        await api('/api/community/topics',{method:'POST',body:{...values,turnstileToken:values['cf-turnstile-response']||''}}); state.modal=null; render(); toast('Discussion submitted for moderator review.'); if(state.page==='forum')loadForum();
      } else if (form.id === 'reply-form') {
        await api(`/api/community/topics/${encodeURIComponent(values.topicId)}/replies`,{method:'POST',body:{...values,turnstileToken:values['cf-turnstile-response']||''}}); form.reset(); if(submit){submit.disabled=false;submit.textContent='Submit reply';} toast('Reply submitted for moderator review.'); loadForumThread(values.topicId);
      } else if (form.id === 'report-form') {
        await api('/api/community/reports',{method:'POST',body:{...values,name:values.name,email:values.email,goodFaithConfirmed:values.goodFaithConfirmed==='yes',targetId:state.reportTarget?.targetId||'',targetUrl:values.targetUrl||state.reportTarget?.targetUrl||'',turnstileToken:values['cf-turnstile-response']||''}}); state.reportTarget=null; form.reset(); navigate('forum'); toast('Thank you. Your notice has been recorded for review.');
      } else if (form.id === 'route-review-form') {
        if(!state.user)throw new Error('Sign in before reviewing a route.');
        const rating=Number(values.rating);if(!Number.isInteger(rating)||rating<1||rating>5)throw new Error('Choose a star rating from 1 to 5.');
        const key=state.reviewRoute?.routeKey||state.slug;const payload={routeName:values.routeName,region:values.region,rating,comment:String(values.comment||'').trim()};
        if(state.routeReviewData?.ownReview?.id)await api(`/api/community/reviews/${encodeURIComponent(state.routeReviewData.ownReview.id)}`,{method:'PATCH',body:payload});
        else await api(`/api/community/routes/${encodeURIComponent(key)}/reviews`,{method:'POST',body:payload});
        toast('Review submitted for moderator approval. It will count toward your rank once published.');await loadRouteReviews(key);
      } else if (form.id === 'planner-form') {
        const fd=new FormData(form), slug=String(fd.get('countrySlug')||''), guide=state.guides.find(g=>g.slug===slug); if(!guide) throw new Error('Choose a country.');
        const regions=fd.getAll('regions'); if(!regions.length && !String(fd.get('customStops')||'').trim()) throw new Error('Choose at least one regional route or enter custom stops.');
        const num=k=>Math.max(0,Number(fd.get(k)||0));
        const routeTemplates=REGIONAL_ROUTES[slug]||[{name:`${guide.capital} & nearby region`,stops:`${guide.capital} → nearby towns`}];
        const stops=routeTemplates.filter(r=>regions.includes(r.name)).map(r=>r.stops).join(' / ');
        state.plannerDraft.push({country:guide.country,slug,flag:guide.flag,regions,routeStops:stops,customStops:String(fd.get('customStops')||'').trim(),flightRoute:String(fd.get('flightRoute')||'').trim(),flightProvider:String(fd.get('flightProvider')||'').trim(),insuranceProvider:String(fd.get('insuranceProvider')||'').trim(),insuranceNotes:String(fd.get('insuranceNotes')||'').trim(),nights:num('nights'),flightOut:num('flightOut'),flightReturn:num('flightReturn'),baggage:num('baggage'),accommodationNight:num('accommodationNight'),foodPerDay:num('foodPerDay'),packedFood:num('packedFood'),intercity:num('intercity'),local:num('local'),activities:num('activities'),insurance:num('insurance'),visa:num('visa'),sim:num('sim'),other:num('other')});
        state.plannerPrefill=slug; state.plannerMeta=plannerMetaValues(); render(); toast(`${guide.country} segment added to your trip.`);
      } else if (form.id === 'auth-form') {
        const signup = form.dataset.mode === 'signup';
        const data = await api(`/api/auth/${signup ? 'register' : 'login'}`, { method: 'POST', body: values });
        state.user = data.user; state.csrf = data.csrfToken || state.csrf; state.modal = null; state.accountTab = 'profile';
        render(); toast(signup ? (data.verificationRequired ? 'Account created. Check your email to verify it.' : 'Welcome to Roamwise. Your account is ready.') : 'Signed in successfully.');
      } else if (form.id === 'forgot-form') {
        const data = await api('/api/auth/forgot-password', { method: 'POST', body: values });
        state.modal = null; render(); toast(data.message);
      } else if (form.id === 'reset-form') {
        const token = state.modal?.token || new URLSearchParams(location.search).get('reset');
        const data = await api('/api/auth/reset-password', { method: 'POST', body: { token, password: values.password } });
        state.modal = null; await getCsrf(); render(); toast(data.message);
        history.replaceState(null, '', location.pathname + location.hash);
      } else if (form.id === 'profile-form') {
        const data = await api('/api/account', { method: 'PATCH', body: { name: values.name } });
        state.user = data.user; render(); loadAccount(); toast('Profile saved.');
      } else if (form.id === 'password-form') {
        const data = await api('/api/account/change-password', { method: 'POST', body: values });
        state.csrf = data.csrfToken || state.csrf; toast(data.message); form.reset();
      } else if (form.id === 'donation-form') {
        const custom = Number(values.custom || document.getElementById('donation-custom')?.value || 0);
        const amountCents = custom > 0 ? Math.round(custom * 100) : state.selectedDonation;
        if (amountCents < 300 || amountCents > 1000000) throw new Error('Donation must be between €3 and €10,000.');
        await checkout('donation', amountCents);
      } else if (form.id === 'guide-form') {
        const list = (v) => String(v || '').split('\n').map(x => x.trim()).filter(Boolean);
        const guide = {
          country: values.country, slug: values.slug, region: values.region, flag: values.flag || '🌍',
          capital: values.capital, currency: values.currency, languages: values.languages, budgetLevel: values.budgetLevel,
          summary: values.summary, highlights: list(values.highlights), frugalTips: list(values.frugalTips),
          transport: values.transport, food: values.food, bestSeason: values.bestSeason, safety: values.safety,
          officialUrl: values.officialUrl || '', advisoryUrl: values.advisoryUrl || '', published: form.querySelector('[name="published"]').checked
        };
        const id = state.modal?.guide?.id;
        if (id) await api(`/api/admin/guides/${id}`, { method: 'PATCH', body: guide });
        else await api('/api/admin/guides', { method: 'POST', body: guide });
        state.modal = null; render(); toast('Country guide saved.'); const refreshed = await api('/api/guides'); state.guides = refreshed.guides; loadAdminTab();
      }
    } catch (error) {
      toast(error.message, true);
      if (['contact-form','topic-form','reply-form','report-form'].includes(form.id) && window.turnstile) {
        const widget = form.querySelector('.cf-turnstile');
        if (widget?.dataset.widgetId) { try { window.turnstile.reset(widget.dataset.widgetId); } catch {} }
      }
      if (submit) { submit.disabled = false; submit.textContent = submit.dataset.original || 'Try again'; }
    }
  });

  document.addEventListener('click', (event) => {
    const mode = event.target.closest('[data-auth-mode]');
    if (mode) { state.modal = { type: 'auth', mode: mode.dataset.authMode }; render(); }
  });
  window.addEventListener('hashchange', parseHash);
  window.addEventListener('popstate', parseHash);
  initialize();
})();
