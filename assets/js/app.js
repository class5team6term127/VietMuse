/* The entire website uses plain JavaScript without a build tool. */
(() => {
'use strict';
const S = window.SITE, A = [...window.ARTICLES].sort((a,b)=> b.date.localeCompare(a.date));
const cats = S.categories;
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
const esc = (s) => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const path = (id) => `./bai-viet.html?id=${encodeURIComponent(id)}`;
const catPath = (id) => `./chuyen-muc.html?muc=${encodeURIComponent(id)}`;
const category = (id) => cats.find(c=>c.slug===id) || cats[0];
const dFmt = (s, opts={day:'2-digit',month:'2-digit',year:'numeric'}) => new Date(s+'T12:00:00').toLocaleDateString(window.VIETMUSE_LANG==='vi'?'vi-VN':'en-GB',opts);
const todayFmt = () => new Intl.DateTimeFormat(window.VIETMUSE_LANG==='vi'?'vi-VN':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());
const SVG = {
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 bookmark:'<path d="M6 4.6A1.6 1.6 0 0 1 7.6 3h8.8A1.6 1.6 0 0 1 18 4.6V21l-6-4-6 4z"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 back:'<path d="m15 5-7 7 7 7"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
 share:'<path d="M12 16V3m0 0L7 8m5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
 check:'<path d="M4 12l5 5L20 6"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',
 book:'<path d="M12 7C9 5 6 5 3 6v13c3-1 6-1 9 1m0-13c3-2 6-2 9-1v13c-3-1-6-1-9 1m0-13v13"/>'
};
function icon(name,cls='') {return `<svg class="icon ${cls}" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[name]||SVG.arrow}</svg>`}
function img(a,cls='', eager=false) {
 const local=`./assets/images/${a.image||'city'}.svg`;
 const url=a.photo || ((S.useOnlinePhotos && window.PHOTOS[a.image]) ? window.PHOTOS[a.image] : local);
 return `<div class="photo-frame ${cls}"><img src="${esc(url)}" alt="Illustrative photo: ${esc(a.title)}" loading="${eager?'eager':'lazy'}" decoding="async" ${eager?'fetchpriority="high"':''} onerror="this.onerror=null;this.src='${local}'"><span class="photo-shine" aria-hidden="true"></span></div>`;
}
function meta(a, withTime=false){return `<div class="story-meta"><span>${dFmt(a.date)}</span>${withTime?`<span class="dot">·</span><span>${a.reading} min read</span>`:''}</div>`}
function tag(a){return `<a class="category-label" href="${catPath(a.category)}">${esc(category(a.category).name)}</a>`}
function saveBtn(a, label=false){ const saved=isSaved(a.id);return `<button type="button" class="bookmark-btn ${saved?'is-saved':''}" data-bookmark="${esc(a.id)}" aria-label="${saved?'Remove bookmark':'Save story'}: ${esc(a.title)}" title="${saved?'Remove bookmark':'Save story'}">${icon('bookmark')} ${label?`<span>${saved?'Saved':'Save story'}</span>`:''}</button>`}
function compactCard(a){return `<article class="compact-card">${img(a,'compact-photo')}<div class="compact-copy">${tag(a)}<h3><a href="${path(a.id)}">${esc(a.title)}</a></h3>${meta(a)}</div></article>`}
function standardCard(a,variant='') {return `<article class="story-card ${variant}"><a href="${path(a.id)}" class="image-link" aria-label="Read story: ${esc(a.title)}">${img(a,'story-photo')}</a><div class="story-card-copy">${tag(a)}<h3><a href="${path(a.id)}">${esc(a.title)}</a></h3><p>${esc(a.excerpt)}</p><div class="card-foot">${meta(a)}${saveBtn(a)}</div></div></article>`}
function listRow(a, n=0){return `<article class="feed-row"><a href="${path(a.id)}" class="feed-image-link">${img(a,'feed-photo')}</a><div class="feed-copy">${tag(a)}<h3><a href="${path(a.id)}">${esc(a.title)}</a></h3><p>${esc(a.excerpt)}</p><div class="card-foot">${meta(a)}${saveBtn(a)}</div></div></article>`}
function sectionHeading(title,sub,href){return `<div class="section-heading"><div><span class="section-kicker">THE EDITORIAL</span><h2>${esc(title)}</h2>${sub?`<p>${esc(sub)}</p>`:''}</div>${href?`<a class="text-link" href="${href}">View all ${icon('arrow')}</a>`:''}</div>`}
function nav(){return `<div class="topbar"><div class="shell topbar-inner"><span class="topbar-note">Design demonstration · Sample content</span><a href="./gioi-thieu.html">About us ${icon('arrow')}</a></div></div>
<header class="masthead shell"><div class="masthead-left vm-daily-note" aria-label="VietMuse daily editorial thought"><span class="issue-index vm-quote-kicker" id="vm-quote-kicker">DAILY LINE · VIETMUSE</span><p class="vm-quote-text" id="vm-quote-text" aria-live="polite">Every day brings a story worth hearing.</p><span class="vm-quote-date" id="vm-quote-date"></span></div><a href="./index.html" class="brand" aria-label="Back to homepage"><span class="vm-theme-mark"><img class="brand-mark" src="./assets/images/vietmuse-mark-light.webp" data-vm-light="./assets/images/vietmuse-mark-light.webp" data-vm-dark="./assets/images/vietmuse-mark-dark.webp" alt="VietMuse lotus emblem" ></span><span class="brand-name">${esc(S.brandMain)}<em>${esc(S.brandAccent)}</em></span><span class="brand-tagline">${esc(S.tagline)}</span></a><div class="masthead-right"><div class="member-tools"><a href="./gui-bai.html">✍ Submit a story</a><a href="./tai-khoan.html" id="login-top-link">Account</a><a href="./quan-ly-bao.html" class="vm-staff-only vm-staff-nav">Newsroom</a></div><a class="header-bookmark" href="./da-luu.html" title="Saved stories">${icon('bookmark')}<span>Saved stories</span><b id="saved-count">0</b></a><form class="header-search" role="search" action="./tim-kiem.html" method="get"><label class="sr-only" for="header-query">Search stories</label><input id="header-query" type="search" name="q" placeholder="Search stories..." required><button type="submit" aria-label="Search">${icon('search')}</button></form></div></header>
<div class="nav-wrap" id="nav-wrap"><div class="shell nav-inner"><a class="nav-home" href="./index.html" aria-label="Home"><span class="vm-theme-mark"><img class="vm-nav-mark" src="./assets/images/vietmuse-mark-light.webp" data-vm-light="./assets/images/vietmuse-mark-light.webp" data-vm-dark="./assets/images/vietmuse-mark-dark.webp" alt="" width="29" height="29"></span></a><button class="mobile-toggle" type="button" id="mobile-toggle" aria-expanded="false" aria-controls="main-nav">${icon('menu')} <span>Sections</span></button><nav class="main-nav" id="main-nav" aria-label="Main navigation"><a class="nav-mainlink" href="./index.html">Home</a><a class="nav-most-read" href="./kham-pha.html?sort=views">Most Read</a><a class="nav-featured-article" href="./final-article/">The Color Thief</a>${cats.slice(0,7).map(c=>`<a href="${catPath(c.slug)}">${esc(c.name)}</a>`).join('')}<a href="./chuyen-muc.html?muc=giai-tri">Entertainment</a><a href="./chuyen-muc.html?muc=the-thao">Sports</a><a href="./da-luu.html" class="mobile-only">Saved stories</a><a href="./gui-bai.html" class="mobile-only vm-mobile-submit">✍ Submit a Perspective</a><div class="mobile-nav-auth" role="group" aria-label="Account access"><span class="mobile-nav-auth-label">YOUR ACCOUNT</span><a class="mobile-auth-login" href="./tai-khoan.html?mode=login">Log in</a><a class="mobile-auth-signup" href="./tai-khoan.html?mode=signup">Sign up</a></div></nav><form class="mobile-search" action="./tim-kiem.html" role="search"><input name="q" type="search" required placeholder="Search stories..."><button type="submit" aria-label="Search">${icon('search')}</button></form>${window.VietMuseI18n.switcher()}<button type="button" class="vm-logo-mode-control" data-vm-logo-mode aria-label="Logo: auto" title="Change logo contrast"><span aria-hidden="true">◐</span><span class="vm-logo-mode-text">Auto</span></button></div></div>
<div class="trending-strip"><div class="shell trending-inner"><span class="trending-label"><i></i> EXPLORE</span><a href="${catPath('van-hoa')}">Life & culture</a><a href="${catPath('giao-duc')}">Education & youth</a><a href="${catPath('cong-nghe')}">Technology & ideas</a><a href="${catPath('moi-truong')}">Urban environment</a></div></div>`}
function footer(){return `<footer class="footer"><div class="shell footer-top"><div class="footer-about"><a class="footer-logo" href="./index.html"><span class="vm-theme-mark"><img class="footer-mark" src="./assets/images/vietmuse-mark-light.webp" data-vm-light="./assets/images/vietmuse-mark-light.webp" data-vm-dark="./assets/images/vietmuse-mark-dark.webp" alt="" ></span><span>${esc(S.brandMain)}<em>${esc(S.brandAccent)}</em></span></a><p>${esc(S.description)}</p><span class="footer-small">An educational website project. Not a professional news organization.</span></div><div class="footer-col"><h3>Explore</h3>${cats.slice(0,5).map(c=>`<a href="${catPath(c.slug)}">${esc(c.name)}</a>`).join('')}</div><div class="footer-col"><h3>Other sections</h3>${cats.slice(5).map(c=>`<a href="${catPath(c.slug)}">${esc(c.name)}</a>`).join('')}</div><div class="footer-col"><h3>Information</h3><a href="./gioi-thieu.html">About us</a><a href="./da-luu.html">Saved stories</a><a href="./gui-bai.html">Submit a story</a><a href="./tai-khoan.html">Account</a><a href="./quan-ly-bao.html">Newsroom</a><a href="./thu-vien-anh.html">Media library</a><a href="./duyet-bai.html">Editorial dashboard</a><a href="./podcast.html">Podcast</a><a href="./tim-kiem.html">Search</a><a href="https://docs.github.com/en/pages" target="_blank" rel="noopener noreferrer">GitHub Pages ${icon('arrow')}</a></div></div><div class="shell footer-bottom"><span>© ${new Date().getFullYear()} VietMuse · Student project</span><span>Original editorial-inspired design · No copied news branding</span></div></footer>`}
function home(){
 const lead=A[0], left=[A[1],A[2]], right=A.slice(3,8), featured=A.slice(5,9);
 const d= A.find(a=>a.category==='goc-nhin') || A[10];
 return `<div class="home shell"><section class="front-title"><div><span class="eyebrow"><span class="eyebrow-rule"></span> HOME · THE DAILY EDITION</span><h1>Stories <i>worth reading</i> today<span class="period">.</span></h1></div><p>Curated reporting and perspectives to help you make sense of the world.</p></section>${window.VietMuseWeather.widget()}
<section class="spotlight-grid" aria-label="Featured stories"><div class="spotlight-side"><div class="rail-heading"><span>IN FOCUS</span><span>01 / 03</span></div>${left.map(a=>`<article class="rail-story"><a href="${path(a.id)}">${img(a,'rail-photo')}</a>${tag(a)}<h3><a href="${path(a.id)}">${esc(a.title)}</a></h3>${meta(a)}</article>`).join('')}</div><article class="lead-story"><a class="lead-cover" href="${path(lead.id)}">${img(lead,'lead-photo',true)}<span class="lead-marker">EDITORIAL PICK</span></a><div class="lead-info">${tag(lead)}<h2><a href="${path(lead.id)}">${esc(lead.title)}</a></h2><p>${esc(lead.excerpt)}</p><div class="lead-byline"><span>By <strong>${esc(lead.author)}</strong> · ${dFmt(lead.date)}</span>${saveBtn(lead)}</div></div></article><aside class="latest-panel"><div class="rail-heading"><span>LATEST HEADLINES</span><span class="small-disc"></span></div>${right.map((a,i)=>`<article class="latest-story"><span class="latest-index">${String(i+1).padStart(2,'0')}</span><div>${tag(a)}<h3><a href="${path(a.id)}">${esc(a.title)}</a></h3>${meta(a)}</div></article>`).join('')}<a href="#tin-moi" class="all-latest">Latest stories ${icon('arrow')}</a></aside></section>
<div class="micro-banner"><span>THE BIGGER PICTURE</span><p>Even in a crowded news cycle, there is room for a story told in full.</p><a href="${catPath('goc-nhin')}">Explore perspectives ${icon('arrow')}</a></div>
<section class="block-section" aria-labelledby="story-picks">${sectionHeading('Editors picks','Follow your curiosity. Stay for the stories that matter.',null)}<div class="cards-grid">${featured.map(a=>standardCard(a)).join('')}</div></section>
<section class="feature-essay" aria-label="Perspectives"><div class="essay-photo">${img(d,'essay-photo-bg')}</div><div class="essay-copy"><span class="essay-eyebrow">PERSPECTIVES / IN DEPTH</span><h2><a href="${path(d.id)}">${esc(d.title)}</a></h2><p>${esc(d.excerpt)}</p><a href="${path(d.id)}" class="essay-cta">Read the story ${icon('arrow')}</a><span class="essay-no">VIETMUSE / LONG READ</span></div></section>
<section class="block-section category-showcase" aria-label="News sections">${sectionHeading('Explore by topic','A different perspective in every section.',null)}<div class="topic-columns">${['van-hoa','giao-duc','cong-nghe','doi-song'].map(slug=>{
const c=category(slug), entries=A.filter(a=>a.category===slug).slice(0,3), top=entries[0];
return `<div class="topic-block"><div class="topic-title"><h3>${esc(c.name)}</h3><a href="${catPath(slug)}" aria-label="Browse section ${esc(c.name)}">${icon('arrow')}</a></div>${top?`<div class="topic-main"><a href="${path(top.id)}">${img(top,'topic-photo')}</a><div>${tag(top)}<h4><a href="${path(top.id)}">${esc(top.title)}</a></h4></div></div>`:''}<div class="topic-list">${entries.slice(1).map(a=>`<a href="${path(a.id)}">${esc(a.title)}${icon('chevron')}</a>`).join('')}</div></div>`
 }).join('')}</div></section>
<section class="block-section feed-section" id="tin-moi">${sectionHeading('Latest on VietMuse','Fresh reporting and perspectives every day.',null)}<div class="feed-layout"><div class="feed-list" id="home-feed">${A.slice(0,6).map(a=>listRow(a)).join('')}</div><aside class="aside-card"><span class="aside-kicker">MOST READ / DEMO</span><h3>Most read</h3>${[...A].sort((a,b)=>b.views-a.views).slice(0,5).map((a,i)=>`<a href="${path(a.id)}" class="popular-row"><span>${String(i+1).padStart(2,'0')}</span><strong>${esc(a.title)}</strong></a>`).join('')}<div class="aside-note">Example rankings, not actual readership figures.</div></aside></div><div class="load-wrap"><button class="load-more" id="load-more" type="button">Load more stories ${icon('arrow')}</button></div></section>
</div>`;
}
function breadcrumb(parts){return `<nav aria-label="Breadcrumbs" class="breadcrumbs"><a href="./index.html">Home</a>${parts.map(p=>`${icon('chevron')} ${p.href?`<a href="${p.href}">${esc(p.label)}</a>`:`<span>${esc(p.label)}</span>`}`).join('')}</nav>`}
function categoryPage(){const slug=new URLSearchParams(location.search).get('muc') || 'van-hoa', c=cats.find(x=>x.slug===slug);if(!c) return notFound('This section does not exist.');
 const items=A.filter(a=>a.category===slug);document.title=`${c.name} | ${S.name}`;
 return `<div class="shell inner-page">${breadcrumb([{label:c.name}])}<div class="archive-heading"><span class="section-kicker">CATEGORY / ${esc(slug.toUpperCase())}</span><h1>${esc(c.name)}<span class="period">.</span></h1><p>${esc(c.description)}</p><span class="archive-count">${items.length} sample articles</span></div><div class="sort-toolbar vm-category-toolbar"><label for="vm-demo-category-sort">Sort stories<select id="vm-demo-category-sort" aria-label="Sort stories in this category"><option value="updated" selected>Recently Updated</option><option value="views">Most Read</option></select></label><span class="vm-sort-help">${items.length} ${items.length===1?'story':'stories'}</span></div><div class="archive-layout"><div class="archive-main" id="vm-demo-category-list">${items.length?`<div class="archive-lead">${img(items[0],'archive-hero-photo')}<div>${tag(items[0])}<h2><a href="${path(items[0].id)}">${esc(items[0].title)}</a></h2><p>${esc(items[0].excerpt)}</p>${meta(items[0])}</div></div>`:''}<div class="archive-grid">${items.slice(1).map(a=>standardCard(a)).join('')}</div></div><aside class="archive-aside"><h3>Explore more</h3>${cats.filter(x=>x.slug!==slug).map(x=>`<a href="${catPath(x.slug)}">${esc(x.name)} ${icon('arrow')}</a>`).join('')}</aside></div></div>`
}
function articlePage(){const id=new URLSearchParams(location.search).get('id'), a=A.find(x=>x.id===id); if(!a) return notFound('We could not find this article.'); const c=category(a.category);document.title=`${a.title} | ${S.name}`;
 const related=A.filter(x=>x.category===a.category&&x.id!==a.id).concat(A.filter(x=>x.category!==a.category&&x.id!==a.id)).slice(0,3);
 const body = a.body.map((t,i)=>i===1?`<h2>Looking closer</h2><p>${esc(t)}</p>`:`<p>${esc(t)}</p>`).join('');
 return `<div class="shell article-page">${breadcrumb([{label:c.name,href:catPath(c.slug)},{label:'Article'}])}<header class="article-head">${tag(a)}<h1>${esc(a.title)}</h1><p class="article-dek">${esc(a.excerpt)}</p><div class="article-head-bottom"><div class="author-avatar" aria-hidden="true">M.</div><div><b>${esc(a.author)}</b><div class="article-date">${dFmt(a.date)} <span>·</span> ${a.reading} min read</div></div><div class="article-actions">${saveBtn(a,true)}<button class="share-btn" type="button" id="share-article">${icon('share')} Share</button></div></div></header>
<figure class="article-hero">${img(a,'article-photo',true)}<figcaption>Illustrative image for this demo article. ${S.useOnlinePhotos?'Images: Unsplash / in-house illustrations.':'In-house illustration.'}</figcaption></figure>
<div class="article-layout"><aside class="article-side"><span>ON THIS PAGE</span><a href="#noi-dung">Main story</a><a href="#doc-them">Read more</a><div class="side-rule"></div><span class="article-side-note">VietMuse. · 2026</span></aside><article class="article-content" id="noi-dung"><div class="article-alert"><strong>This is a sample article.</strong> This content demonstrates the layout and is not verified reporting.</div><p class="dropcap">${esc(a.excerpt)}</p>${body}<blockquote>“A compelling perspective often begins with a thoughtful question.”</blockquote><h2>The takeaway</h2><p>A story does not always end with a single answer. Sometimes the value lies in seeing the world differently, talking with others, and reaching your own conclusions.</p><div class="article-end">— END —</div><div class="article-bottom-actions">${saveBtn(a,true)}<button id="share-bottom" class="share-btn" type="button">${icon('share')} Copy link</button></div><div class="article-topics"><span>Topics:</span><a href="${catPath(c.slug)}">${esc(c.name)}</a><a href="./tim-kiem.html?q=${encodeURIComponent('perspectives')}">Perspectives</a></div></article><aside class="article-extra"><div class="article-extra-box"><span>UP NEXT</span>${related.slice(0,2).map(x=>`<a href="${path(x.id)}">${img(x,'mini-photo')}<b>${esc(x.title)}</b></a>`).join('')}</div></aside></div>
<section class="block-section related-section" id="doc-them">${sectionHeading('You might also like','More stories on related topics.',catPath(c.slug))}<div class="cards-grid cards-three">${related.map(x=>standardCard(x)).join('')}</div></section></div>`;
}
function searchPage(){const q=(new URLSearchParams(location.search).get('q')||'').trim();const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const matches=q?A.filter(a=>norm([a.title,a.excerpt,a.author,category(a.category).name,...a.body].join(' ')).includes(norm(q))):[];document.title=`Search | ${S.name}`;
 return `<div class="shell inner-page">${breadcrumb([{label:'Search'}])}<div class="archive-heading"><span class="section-kicker">SEARCH / DISCOVER</span><h1>Search<span class="period">.</span></h1><p>Find stories and topics that interest you.</p><form class="search-large" action="./tim-kiem.html" role="search"><input name="q" type="search" required value="${esc(q)}" placeholder="Enter keywords, e.g. education"><button type="submit">${icon('search')} Search</button></form></div>${q?`<div class="result-heading">${matches.length} results for <strong>“${esc(q)}”</strong></div>${matches.length?`<div class="results-grid">${matches.map(a=>standardCard(a)).join('')}</div>`:`<div class="empty-state">${icon('search')}<h2>No matching articles found</h2><p>Try a shorter search or explore the sections below.</p><a href="./index.html" class="solid-link">Back to homepage ${icon('arrow')}</a></div>`}`:`<div class="search-suggestions"><h2>Topics you may like</h2>${cats.map(c=>`<a href="${catPath(c.slug)}">${esc(c.name)} ${icon('arrow')}</a>`).join('')}</div>`}</div>`;
}
function savedPage(){document.title=`Saved stories | ${S.name}`;const ids=getSaved(),items=ids.map(id=>A.find(x=>x.id===id)).filter(Boolean);return `<div class="shell inner-page">${breadcrumb([{label:'Saved stories'}])}<div class="archive-heading"><span class="section-kicker">YOUR READING LIST</span><h1>Saved stories<span class="period">.</span></h1><p>Stories saved in this browser on this device.</p><span class="archive-count">${items.length} saved stories</span></div>${items.length?`<div class="results-grid">${items.map(a=>standardCard(a)).join('')}</div>`:`<div class="empty-state">${icon('bookmark')}<h2>Your reading list is empty</h2><p>Use the bookmark icon on an article to save it here. No account needed.</p><a class="solid-link" href="./index.html">Browse stories ${icon('arrow')}</a></div>`}</div>`}
function aboutPage(){document.title=`About us | ${S.name}`;return `<div class="shell inner-page about-page">${breadcrumb([{label:'About us'}])}<div class="about-hero"><span class="section-kicker">ABOUT US</span><h1>The people behind <em>VietMuse.</em></h1><p>VietMuse is a bilingual student-led news and perspectives platform. We believe every story has a human side worth exploring.</p></div><div class="about-grid"><div><span>01 / OUR TEAM</span><h2>Made together.</h2><p>Our student team works across research, writing, editing, design, and technology to bring VietMuse to life.</p></div><div><span>02 / OUR MISSION</span><h2>Look beyond the headlines.</h2><p>We aim to create space for thoughtful reporting, different perspectives, and respectful conversations in Vietnamese and English.</p></div><div><span>03 / MEET THE TEAM</span><h2>The faces behind VietMuse</h2><p>Meet our team members, explore their roles, and discover what each person contributes. Member introductions will be added here.</p></div></div><a href="./index.html" class="solid-link">Explore the homepage ${icon('arrow')}</a></div>`}
function notFound(msg){document.title=`Not found | ${S.name}`;return `<div class="shell inner-page"><div class="empty-state"><h1>Not found<span class="period">.</span></h1><p>${esc(msg)}</p><a class="solid-link" href="./index.html">Back to homepage ${icon('arrow')}</a></div></div>`}
function getSaved(){try{const a=JSON.parse(localStorage.getItem('moc-saved')||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function isSaved(id){return getSaved().includes(id)}
function toggleSave(id){const set=getSaved();const next=set.includes(id)?set.filter(x=>x!==id):[...set,id];try{localStorage.setItem('moc-saved',JSON.stringify(next))}catch{}if(document.body.dataset.page==='saved'){$('#page-content').innerHTML=savedPage()}else updateSaveBtns();toast(window.VietMuseI18n.t(next.includes(id)?'Story added to your reading list.':'Story removed from your reading list.'));updateSaveCount()}
function updateSaveCount(){const el=$('#saved-count');if(el)el.textContent=getSaved().length}
function updateSaveBtns(){$$('[data-bookmark]').forEach(b=>{const saved=isSaved(b.dataset.bookmark);b.classList.toggle('is-saved',saved);b.setAttribute('aria-label',`${saved?'Remove bookmark':'Save story'}`);b.title=saved?'Remove bookmark':'Save story';const sp=$('span',b);if(sp)sp.textContent=saved?'Saved':'Save story'})}
let toastTimer=0;
function toast(message){let box=$('#toast-message');if(!box){box=document.createElement('div');box.id='toast-message';box.className='toast-message';box.setAttribute('role','status');document.body.appendChild(box)}box.textContent=window.VietMuseI18n.t(message);box.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove('show'),3300)}
async function share(){const url=window.location.href;try{if(navigator.share){await navigator.share({title:document.title,url});return}if(navigator.clipboard && window.isSecureContext){await navigator.clipboard.writeText(url);toast('Article link copied!');return}const temp=document.createElement('textarea');temp.value=url;document.body.appendChild(temp);temp.select();const ok=document.execCommand('copy');temp.remove();toast(ok?'Link copied!':'Please copy the URL from the address bar.')}catch(e){if(e.name!=='AbortError')toast('Please copy the URL from the address bar.')}}
// V26: Public CMS pages must never display the old sample-article layout.
// A lightweight skeleton is shown only while published stories are fetched.
function cmsLoading(page){
 const vi=window.VIETMUSE_LANG==='vi';
 const msg=vi?'Đang tải tin tức VietMuse…':'Loading VietMuse stories…';
 const section=page==='home'?(vi?'TIN NỔI BẬT':'IN FOCUS'):(vi?'BÀI VIẾT':'STORIES');
 const bar=(w='100%')=>`<span class="vm-load-bar" style="width:${w}"></span>`;
 const card=`<div class="vm-load-card">${bar('100%')}<div class="vm-load-image"></div><div class="vm-load-copy">${bar('40%')}${bar('92%')}${bar('72%')}${bar('38%')}</div></div>`;
 return `<div class="shell vm-news-loading ${page==='home'?'vm-news-loading-home':''}" role="status" aria-live="polite" aria-busy="true"><div class="vm-load-topline"><span class="vm-load-label">${section}</span><span class="vm-load-message">${msg}</span></div><div class="vm-load-grid">${card}${card}${card}</div></div>`;
}
function init(){
 const header=$('#site-header'),main=$('#page-content'),foot=$('#site-footer');if(!header||!main||!foot)return;
 header.innerHTML=nav();foot.innerHTML=footer();let page=document.body.dataset.page||'home';
 const finalMeta=()=>{
   const isVi=window.VIETMUSE_LANG==='vi';
   return {
     isVi,
     lang:isVi?'vi':'en',
     title:isVi
       ?'Colorist tại The Color Thief: Đằng sau nghệ thuật “vẽ màu” trên tóc ở Hà Nội'
       :'Colorists at The Color Thief: The Art of “Painting” Hair in Hanoi',
     deck:isVi
       ?'Đằng sau những màu tóc nổi bật của giới trẻ Hà Nội là sự kết hợp giữa cái tôi cá tính và sự sáng tạo của những người thợ nhuộm tóc chuyên nghiệp (Colorist).'
       :'Behind the eye-catching hair colors of Hanoi’s young people is a combination of personal expression and the creativity of professional hair colorists.',
     kicker:isVi?'BÀI ĐẶC BIỆT · 17/12/2026':'SPECIAL FEATURE · 17/12/2026',
     leadBadge:isVi?'BÀI VIẾT NỔI BẬT':'EDITORIAL PICK',
     catLabel:isVi?'VĂN HÓA':'CULTURE',
     cardLabel:isVi?'VĂN HÓA · BÀI ĐẶC BIỆT · VI / EN':'CULTURE · SPECIAL REPORT · VI / EN',
     cta:isVi?'Đọc bài tương tác ↗':'Read the interactive story ↗',
     img:'https://lh3.googleusercontent.com/d/1Y4nCNedBUciuVnBeYd1eoVEu77_UP3tF=w1200',
     imgFallback:'https://drive.google.com/thumbnail?id=1Y4nCNedBUciuVnBeYd1eoVEu77_UP3tF&sz=w1200',
     imgLocal:'./assets/images/final-article/the-color-thief-cover-white.png'
   };
 };
 const finalImgTag=(m,cls,styleAttr,eager=false)=>`<img class="${cls}" src="${m.img}" alt="Colorist tại The Color Thief" loading="${eager?'eager':'lazy'}" decoding="async" referrerpolicy="no-referrer" style="${styleAttr}" onerror="if(!this.dataset.step){this.dataset.step='1';this.src='${m.imgFallback}';}else if(this.dataset.step==='1'){this.dataset.step='2';this.src='${m.imgLocal}';}">`;
 let syncingFinal=false;
 const syncFinalArticle=()=>{
   if(syncingFinal)return;
   syncingFinal=true;
   try{
     const m=finalMeta();
     const isSkeleton=!!main.querySelector('.vm-news-loading');

     // 1. Homepage top feature banner
     if(page==='home'){
       let feature=document.querySelector('#vm-final-feature-entry');
       if(!feature){
         feature=document.createElement('a');
         feature.id='vm-final-feature-entry';
         feature.className='vm-final-feature';
         feature.href='./final-article/';
         main.insertBefore(feature,main.firstChild);
       }
       if(feature.dataset.vmLang!==m.lang){
         feature.dataset.vmLang=m.lang;
         feature.setAttribute('aria-label',m.title);
         feature.innerHTML=`<span class="vm-final-feature-thumb">${finalImgTag(m,'vm-final-banner-img','display:block;width:100%;height:100%;object-fit:cover;object-position:center;')}</span><span class="vm-final-feature-body"><span class="vm-final-feature-kicker">${m.kicker}</span><strong>${esc(m.title)}</strong><span class="vm-final-feature-deck">${esc(m.deck)} <b>${m.cta}</b></span></span>`;
       }
     }

     // 2. Homepage center hero ("BÀI VIẾT NỔI BẬT" / .lead-story)
     if(page==='home' && !isSkeleton){
       const lead=main.querySelector('.spotlight-grid .lead-story');
       if(lead){
         const alreadyFinal=lead.dataset.vmFinalLead==='1';
         if(!alreadyFinal){
           // Save displaced lead story so we can move it cleanly into "TIN MỚI NHẤT"
           const origAnchor=lead.querySelector('h2 a')||lead.querySelector('a.lead-cover')||lead.querySelector('a[href]');
           const origHref=origAnchor?origAnchor.getAttribute('href'):'';
           const origTitle=(lead.querySelector('h2 a, h2')?.textContent||'').trim();
           const origCat=(lead.querySelector('.category-label, .small-category')?.textContent||'').trim();
           const metaRaw=(lead.querySelector('.lead-byline, .story-meta, small')?.textContent||'').trim();
           const dateMatch=metaRaw.match(/\d{1,2}\/\d{1,2}\/\d{4}/);
           const origDate=dateMatch?dateMatch[0]:metaRaw;

           if(origHref && origTitle && !/final-article/i.test(origHref)){
             const latestPanel=main.querySelector('.spotlight-grid .latest-panel');
             if(latestPanel){
               const dupFinalLink=latestPanel.querySelector('.latest-story a[href*="final-article"]');
               const dupItem=dupFinalLink?dupFinalLink.closest('.latest-story'):null;
               const alreadyInLatest=Array.from(latestPanel.querySelectorAll('.latest-story a[href]')).some(a=>a.getAttribute('href')===origHref);
               if(dupItem && !alreadyInLatest){
                 const contentDiv=dupItem.querySelector('div');
                 if(contentDiv){
                   contentDiv.innerHTML=`${origCat?`<span class="vm-final-latest-label">${esc(origCat)}</span>`:''}<h3><a href="${esc(origHref)}">${esc(origTitle)}</a></h3>${origDate?`<div class="story-meta"><span>${esc(origDate)}</span></div>`:''}`;
                 }
               }
             }
           }
           lead.dataset.vmFinalLead='1';
           lead.classList.add('vm-final-lead-story');
         }
         if(lead.dataset.vmFinalLang!==m.lang){
           lead.dataset.vmFinalLang=m.lang;
           lead.innerHTML=`<a class="lead-cover" href="./final-article/" aria-label="${esc(m.title)}"><div class="photo-frame lead-photo">${finalImgTag(m,'vm-final-lead-img','display:block;width:100%;height:100%;object-fit:cover;object-position:center;',true)}<span class="photo-shine" aria-hidden="true"></span></div><span class="lead-marker">${m.leadBadge}</span></a><div class="lead-info"><a class="category-label" href="./chuyen-muc.html?muc=van-hoa">${m.cardLabel}</a><h2><a href="./final-article/">${esc(m.title)}</a></h2><p>${esc(m.deck)}</p><div class="lead-byline"><span><strong>VietMuse Editorial Team</strong> · 17/12/2026</span></div></div>`;
         }
       }
     }

     // 3. Culture category page (chuyen-muc.html?muc=van-hoa): ensure The Color Thief card is always shown first
     const curMuc=(new URLSearchParams(location.search).get('muc')||'').toLowerCase();
     if(page==='category' && curMuc==='van-hoa' && !isSkeleton){
       const existingInCat=main.querySelector('.community-grid a[href*="final-article"], .archive-grid a[href*="final-article"], .archive-lead a[href*="final-article"]');
       if(!existingInCat){
         let grid=main.querySelector('.community-grid')||main.querySelector('.archive-grid');
         if(!grid){
           const host=main.querySelector('.v3, .inner-page, .shell')||main;
           const emptyEl=host.querySelector('.empty-copy, .empty-state');
           grid=document.createElement('div');
           grid.className='community-grid';
           if(emptyEl && emptyEl.parentNode){
             emptyEl.parentNode.replaceChild(grid,emptyEl);
           }else{
             host.appendChild(grid);
           }
         }
         const card=document.createElement('article');
         card.className='community-card vm-final-article-card';
         card.dataset.vmInjectedCat='1';
         card.innerHTML=`<a class="community-thumb vm-final-article-thumb" href="./final-article/" aria-label="${esc(m.title)}">${finalImgTag(m,'vm-final-tct-img','display:block;width:100%;height:100%;aspect-ratio:16/9;object-fit:cover;object-position:center;')}</a><div><span class="small-category">${m.cardLabel}</span><h3><a href="./final-article/">${esc(m.title)}</a></h3><p>${esc(m.deck)}</p><small>VietMuse Editorial Team · 17/12/2026</small></div>`;
         grid.insertBefore(card,grid.firstChild);

         // Update visible story count label once so it includes The Color Thief
         const countEl=main.querySelector('.vm-sort-help, .archive-count');
         if(countEl && countEl.dataset.vmCounted!=='1'){
           const numMatch=(countEl.textContent||'').match(/\d+/);
           if(numMatch){
             const nextCount=Number(numMatch[0])+1;
             countEl.textContent=countEl.textContent.replace(/\d+/,String(nextCount));
             countEl.dataset.vmCounted='1';
           }
         }
       }
     }

     // 4. Editorial cards (.vm-final-article-card) across Home / Category / Explore / Search
     main.querySelectorAll('.vm-final-article-card').forEach(card=>{
       const thumb=card.querySelector('.vm-final-article-thumb')||card.querySelector('.community-thumb');
       if(thumb){
         thumb.style.cssText='flex:0 0 auto;display:block;width:100%;height:auto;min-height:0;aspect-ratio:16/9;margin:0 0 12px;padding:0;overflow:hidden;border-radius:6px;background:#e8ddcd;';
         let pic=thumb.querySelector('img.vm-final-tct-img');
         if(!pic){
           thumb.innerHTML=finalImgTag(m,'vm-final-tct-img','display:block;width:100%;height:100%;aspect-ratio:16/9;object-fit:cover;object-position:center;');
         }else if(pic.getAttribute('src')!==m.img && !pic.dataset.step){
           pic.setAttribute('src',m.img);
         }
       }
       const cat=card.querySelector('.small-category');
       if(cat && cat.textContent!==m.cardLabel)cat.textContent=m.cardLabel;
       const hLink=card.querySelector('h3 a')||card.querySelector('h3');
       if(hLink && hLink.textContent!==m.title)hLink.textContent=m.title;
       const p=card.querySelector('p');
       if(p && p.textContent!==m.deck)p.textContent=m.deck;
     });

     // 5. Any other links to final-article/ still carrying the old "Beyond the Colour" text
     main.querySelectorAll('a[href*="final-article"]').forEach(link=>{
       if(link.id==='vm-final-feature-entry' || link.closest('.vm-final-article-card') || link.closest('.vm-final-lead-story'))return;
       if(/beyond the colou?r/i.test(link.textContent||'')){
         const target=link.querySelector('strong')||link.querySelector('span:not(.vm-final-latest-label)')||link;
         if(target.textContent!==m.title)target.textContent=m.title;
       }
     });
   }finally{syncingFinal=false;}
 };
 syncFinalArticle();
 if('MutationObserver'in window){
   let scheduled=false;
   const observer=new MutationObserver(()=>{
     if(scheduled)return;
     scheduled=true;
     requestAnimationFrame(()=>{scheduled=false;syncFinalArticle();});
   });
   observer.observe(main,{childList:true,subtree:true});
 }
 document.addEventListener('click',ev=>{
   if(ev.target.closest('[data-vm-lang]'))setTimeout(syncFinalArticle,80);
 });
 const cmsPage=['home','category','search','explore'].includes(page);
 main.innerHTML=cmsPage?cmsLoading(page):({home,category:categoryPage,article:articlePage,search:searchPage,saved:savedPage,about:aboutPage,submit:()=>'',account:()=>'',moderation:()=>'',newsroom:()=>'',explore:()=>'',podcast:()=>'',reader:()=>''}[page]||home)();
 if(page==='home')document.title=`Home | ${S.name}`;
 updateSaveCount();updateSaveBtns();
 window.VietMuseI18n?.translateNow?.();
 const currentUrl=location.pathname.split('/').pop()||'index.html';$$('.main-nav a').forEach(a=>{try{if(new URL(a.href,location.href).pathname.endsWith(currentUrl) && currentUrl==='index.html')a.classList.add('active');if(page==='category' && new URL(a.href).searchParams.get('muc')===new URLSearchParams(location.search).get('muc'))a.classList.add('active')}catch{}});
 document.addEventListener('click',event=>{
   const save=event.target.closest('[data-bookmark]');if(save){event.preventDefault();toggleSave(save.dataset.bookmark);return}
   const toggle=event.target.closest('#mobile-toggle');if(toggle){const opened=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!opened));$('#nav-wrap').classList.toggle('mobile-open',!opened);toggle.innerHTML=icon(opened?'menu':'close')+' <span>Sections</span>';return}
   if(event.target.closest('#share-article, #share-bottom')){share();return}
   const load=event.target.closest('#load-more');if(load){const feed=$('#home-feed');if(feed){feed.insertAdjacentHTML('beforeend',A.slice(6).map(a=>listRow(a)).join(''));load.remove();updateSaveBtns();toast('All sample stories are now visible.')}return}
   if(event.target.closest('#main-nav a') && $('#nav-wrap')) {$('#nav-wrap').classList.remove('mobile-open'); const m=$('#mobile-toggle');if(m){m.setAttribute('aria-expanded','false');m.innerHTML=icon('menu')+' <span>Sections</span>'}}
 });
 document.addEventListener('change',event=>{if(event.target.id==='vm-demo-category-sort'){
   const slug=new URLSearchParams(location.search).get('muc')||'van-hoa';
   const stories=A.filter(a=>a.category===slug).sort((a,b)=>event.target.value==='views'?(Number(b.views||0)-Number(a.views||0)):b.date.localeCompare(a.date));
   const area=$('#vm-demo-category-list');if(!area)return;
   area.innerHTML=stories.length?`<div class="archive-lead">${img(stories[0],'archive-hero-photo')}<div>${tag(stories[0])}<h2><a href="${path(stories[0].id)}">${esc(stories[0].title)}</a></h2><p>${esc(stories[0].excerpt)}</p>${meta(stories[0])}</div></div><div class="archive-grid">${stories.slice(1).map(a=>standardCard(a)).join('')}</div>`:'<p>No stories in this section yet.</p>';
   updateSaveBtns();
 }});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const t=$('#mobile-toggle');if(t){t.setAttribute('aria-expanded','false');$('#nav-wrap').classList.remove('mobile-open');t.innerHTML=icon('menu')+' <span>Sections</span>'}}});
}
document.addEventListener('DOMContentLoaded',init);
})();
