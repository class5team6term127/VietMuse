/* VietMuse V24 · Guest and registered reader submissions with moderation. Never embed server secrets in this file. */
(()=>{'use strict';
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)];
const html=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('en-GB');
const isUrl=s=>{try{let u=new URL(s);return u.protocol==='https:'?u.href:null}catch{return null}};
const stamp=d=>d?new Date(d).toLocaleDateString(window.VIETMUSE_LANG==='vi'?'vi-VN':'en-GB',{day:'2-digit',month:'2-digit',year:'numeric'}):'—';
const cfg=window.COMMUNITY_CONFIG||{}, ready=Boolean(cfg.supabaseUrl?.startsWith('https://') && cfg.publishableKey && window.supabase?.createClient);
const sb=ready?window.supabase.createClient(cfg.supabaseUrl,cfg.publishableKey):null;
const categories=window.SITE?.categories||[], category=s=>categories.find(x=>x.slug===s)?.name||'Perspectives';
const path=p=>`./bai-ban-doc.html?id=${encodeURIComponent(p.id)}`;
const loading='<p class="muted-small">Loading data…</p>';
let me=null,role='reader', allPosts=[],metrics={},mode=(new URLSearchParams(location.search).get('mode')==='signup'?'signup':'login'),filter='all',sort=(new URLSearchParams(location.search).get('sort')==='new'?'new':'views'),currentPost=null;
let draftPoll=['Agree','Disagree'];
let guestSubmitting=false, guestReceipt='';
let crowdVoteSubmitting=false; // Prevent multiple guest sign-ins / duplicate vote requests.
let publicLoadError=null; // Do not show demo stories when the live database is unavailable.
const isGuestUser=()=>Boolean(me?.is_anonymous);
const hasRegisteredAccount=()=>Boolean(me&&!isGuestUser());
const activeStaff=()=>role==='admin'||role==='editor';
const note='<div class="setup-note"><strong>Supabase is not connected.</strong> Follow the setup guide, run <code>backend/02-V3-SUPABASE.sql</code>, then enter your project URL and publishable key in <code>assets/js/config.js</code>. This is a demonstration interface until connected. Do not submit real passwords or articles yet.</div>';
// Safe lightweight article formatter. Never render stored HTML directly.
function renderStoryBody(body){
 const lines=String(body||'').replace(/\r/g,'').split('\n'),out=[];let paragraphs=[],items=[];
 const flush=()=>{if(paragraphs.length){const txt=html(paragraphs.join(' ')).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>');out.push('<p>'+txt+'</p>');paragraphs=[]}if(items.length){out.push('<ul class="vm-story-list">'+items.map(x=>'<li>'+html(x).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>')+'</li>').join('')+'</ul>');items=[]}};
 // Parse a dedicated block instead of converting stored article body into raw HTML.
 // Both :::note and the earlier :::info spelling remain supported.
 for(let i=0;i<lines.length;i++){
   const raw=lines[i],line=raw.trim();
   const note=line.match(/^:::(?:note|info)(?:\s+(fill))?(?:\|([^\n|]{0,100}))?$/i);
   if(note){
     const end=lines.findIndex((value,k)=>k>i&&value.trim()===':::');
     if(end>i){
       const content=lines.slice(i+1,end).join('\n').trim();
       flush();
       if(content){
         const title=String(note[2]||'').trim()||(window.VIETMUSE_LANG==='vi'?'Thông tin bên lề':'Side note');
         const paragraphsHTML=content.split(/\n\s*\n/).filter(Boolean).map(part=>
           '<p>'+html(part.trim()).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>')+'</p>'
         ).join('');
         out.push('<aside class="vm-side-note'+(note[1]?' is-filled':'')+'" role="note">'+
           '<div class="vm-side-note-title"><span aria-hidden="true" class="vm-side-note-symbol">i</span>'+html(title)+'</div>'+
           '<div class="vm-side-note-content">'+paragraphsHTML+'</div></aside>');
       }
       i=end;
       continue;
     }
   }
   if(!line){flush();continue}
   // [[image|HTTPS-URL|caption|source]]; the source is optional for older stories.
   const img=line.match(/^\[\[image\|(https:\/\/[^|\]\s]+)\|([^|\]]*)(?:\|([^\]]*))?\]\]$/);
   if(img){
     flush();const url=isUrl(img[1]);
     if(url){
       const caption=String(img[2]||'').trim(),source=String(img[3]||'').trim();
       const label=window.VIETMUSE_LANG==='vi'?'Nguồn':'Source';
       const credits=(caption?'<span>'+html(caption)+'</span>':'')+(source?'<small class="vm-photo-source">'+label+': '+html(source)+'</small>':'');
       out.push('<figure class="vm-inline-photo"><img src="'+html(url)+'" loading="lazy" referrerpolicy="no-referrer" alt="'+html(caption||'Article image')+'">'+(credits?'<figcaption>'+credits+'</figcaption>':'')+'</figure>');
     }
     continue;
   }
   // [[video|HTTPS YouTube/Vimeo/direct MP4/WebM URL|caption|source]].
   const vid=line.match(/^\[\[video\|(https:\/\/[^|\]\s]+)\|([^|\]]*)(?:\|([^\]]*))?\]\]$/);
   if(vid){
     flush();const info=window.VMStoryMedia?.videoInfo(vid[1]);
     if(info){
       const title=String(vid[2]||'').trim(),source=String(vid[3]||'').trim();
       const credit=(title?'<span>'+html(title)+'</span>':'')+(source?'<small class="vm-photo-source">'+(window.VIETMUSE_LANG==='vi'?'Nguồn':'Source')+': '+html(source)+'</small>':'');
       const player=info.kind==='iframe'?'<iframe loading="lazy" src="'+html(info.src)+'" title="'+html(title||'Embedded '+info.provider+' video')+'" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>':'<video controls preload="metadata" playsinline src="'+html(info.src)+'">'+html('Your browser does not support this video.')+'</video>';
       out.push('<figure class="vm-inline-video"><div class="vm-video-player">'+player+'</div>'+(credit?'<figcaption>'+credit+'</figcaption>':'')+'</figure>');
     }
     continue;
   }
   if(/^#{2,3} /.test(line)){flush();const level=line.startsWith('### ')?3:2,txt=line.slice(level+1);out.push('<h'+level+' class="vm-story-heading">'+html(txt)+'</h'+level+'>');continue}
   if(line.startsWith('> ')){flush();out.push('<blockquote class="vm-story-quote">'+html(line.slice(2))+'</blockquote>');continue}
   if(line.startsWith('- ')){if(paragraphs.length)flush();items.push(line.slice(2));continue}
   if(items.length)flush();paragraphs.push(line)
 }flush();return out.join('')||'<p></p>';
}
window.VMStoryBody=renderStoryBody;
function articleCredits(p){
 const name=String(p.author_name||'VietMuse').trim();
 const isVi=window.VIETMUSE_LANG==='vi';
 const parts=['<span class="vm-credit-author">'+html(name)+'</span>'];
 if(p.editor_name)parts.push('<span class="vm-credit-role"><b>'+(isVi?'Biên tập':'Editor')+':</b> '+html(p.editor_name)+'</span>');
 if(p.translator_name)parts.push('<span class="vm-credit-role"><b>'+(isVi?'Dịch giả':'Translator')+':</b> '+html(p.translator_name)+'</span>');
 // The original publication date stays unchanged when editors update a published story.
 // news_post_guard sets both timestamps to the same transaction time at first publication.
 const date=p.published_at||p.created_at;
 const publicationMs=Date.parse(p.published_at||'');
 const updateMs=Date.parse(p.updated_at||'');
 const wasEdited=p.status==='published' && Number.isFinite(publicationMs) && Number.isFinite(updateMs) && updateMs>publicationMs;
 const editedLabel=wasEdited?'<span class="vm-credit-edited">'+(isVi?'(Đã chỉnh sửa)':'(Edited)')+'</span>':'';
 parts.push('<span class="vm-credit-date-group"><time class="vm-credit-date"'+(date?' datetime="'+html(String(date).slice(0,10))+'"':'')+'>'+stamp(date)+'</time>'+editedLabel+'</span>');
 return '<div class="vm-credit-bar">'+parts.join('')+'</div>';
}
function alertUI(message,error=false){let box=$('#v3-toast');if(!box){box=document.createElement('div');box.id='v3-toast';box.className='community-toast';box.setAttribute('role','status');document.body.append(box)}box.textContent=window.VietMuseI18n.t(message);box.className='community-toast show'+(error?' error':'');setTimeout(()=>box.classList.remove('show'),4500)}
function shell(title,kicker,description,body){return `<div class="shell inner-page community-page v3"><div class="archive-heading"><span class="section-kicker">${html(kicker)}</span><h1>${html(title)}<span class="period">.</span></h1><p>${html(description)}</p></div>${body}</div>`}
function articlePic(p,cl=''){let src=isUrl(p.cover_url)||'./assets/images/vietmuse-mark.webp';return `<img class="vm-story-cover ${cl}" src="${html(src)}" alt="${html(p.cover_url?'Article cover': 'VietMuse')}" loading="lazy">`}
function card(p){const m=metrics[p.id]||{};return `<article class="community-card"><a href="${path(p)}" class="community-thumb">${articlePic(p)}</a><div><span class="small-category">${html(category(p.category))}${p.post_type==='forum'?' · FORUM':''} · ${p.language==='en'?'EN':'VI'}</span><h3><a href="${path(p)}">${html(p.title)}</a></h3>${p.excerpt?.trim()?`<p>${html(p.excerpt)}</p>`:''}<small>${stamp(p.published_at)} · ${Number(m.views||0).toLocaleString(window.VIETMUSE_LANG==='vi'?'vi-VN':'en-GB')} views · ${Number(m.comments||0).toLocaleString(window.VIETMUSE_LANG==='vi'?'vi-VN':'en-GB')} responses</small></div></article>`}
function ranked(p,key,i){const m=metrics[p.id]||{};return `<a class="ranking-row" href="${path(p)}"><b>${String(i+1).padStart(2,'0')}</b><span>${html(p.title)}<small>${Number(m[key]||0)} ${key==='views'?'views':'comments'}</small></span></a>`}
function list(kind,cat='all',sorting='new'){let a=allPosts.filter(x=>x.status==='published'&&(kind==='all'||x.post_type===kind)&&(cat==='all'||x.category===cat)&&(!x.language||x.language===window.VIETMUSE_LANG));a.sort((x,y)=>sorting==='views'?((metrics[y.id]?.views||0)-(metrics[x.id]?.views||0)||new Date(y.published_at||y.created_at||0)-new Date(x.published_at||x.created_at||0)):sorting==='comments'?(metrics[y.id]?.comments||0)-(metrics[x.id]?.comments||0):sorting==='updated'?new Date(y.updated_at||y.published_at||y.created_at||0)-new Date(x.updated_at||x.published_at||x.created_at||0):new Date(y.published_at||y.created_at||0)-new Date(x.published_at||x.created_at||0));return a}
function noPosts(){return '<div class="notice-panel"><strong>No stories have been published yet.</strong> The editorial team can visit <a href="./duyet-bai.html">the editorial dashboard</a> to write a story or import sample articles.</div>'}
function homepage(){const news=list('news'),forum=list('forum'),lead=news[0],sides=news.slice(1,3),latest=news.slice(3,9);const topViews=[...list('all')].sort((a,b)=>(metrics[b.id]?.views||0)-(metrics[a.id]?.views||0)).slice(0,5);const topComments=[...list('all')].sort((a,b)=>(metrics[b.id]?.comments||0)-(metrics[a.id]?.comments||0)).slice(0,5);
return `<div class="shell home v3-home"><section class="front-title"><div><span class="eyebrow">HOME · THE DAILY EDITION</span><h1>Stories <i>worth reading</i> today<span class="period">.</span></h1></div><p>Reporting from the newsroom. Perspectives from the community.</p></section>${window.VietMuseWeather.widget()}${lead?`<section class="spotlight-grid"><div class="spotlight-side"><div class="rail-heading">IN FOCUS</div>${sides.map(p=>`<article class="rail-story"><a href="${path(p)}">${articlePic(p,'rail-photo')}</a><h3><a href="${path(p)}">${html(p.title)}</a></h3><small>${stamp(p.published_at)}</small></article>`).join('')}</div><article class="lead-story"><a class="lead-cover" href="${path(lead)}">${articlePic(lead,'lead-photo')}<span class="lead-marker">FEATURED STORY</span></a><div class="lead-info"><span class="small-category">${html(category(lead.category))}</span><h2><a href="${path(lead)}">${html(lead.title)}</a></h2>${lead.excerpt?.trim()?`<p>${html(lead.excerpt)}</p>`:''}<small>${html(lead.author_name)} · ${stamp(lead.published_at)}</small></div></article><aside class="latest-panel"><div class="rail-heading">LATEST HEADLINES</div><article class="latest-story vm-final-latest"><span class="latest-index">01</span><div><span class="vm-final-latest-label">CULTURE · SPECIAL REPORT</span><h3><a href="./final-article/">Beyond the Colour</a></h3><small><time datetime="2026-12-17">17/12/2026</time></small></div></article>${latest.map((p,i)=>`<article class="latest-story"><span class="latest-index">${String(i+2).padStart(2,'0')}</span><div><h3><a href="${path(p)}">${html(p.title)}</a></h3><small>${stamp(p.published_at)}</small></div></article>`).join('')}<a href="./kham-pha.html?sort=views" class="text-link">Most Read →</a><section class="podcast-rail"><span>🎙 PODCAST</span><h3>Listen to the story</h3><a href="./podcast.html">Explore podcasts →</a></section></aside></section>`:noPosts()}
<section class="community-features"><a class="feature-tile" href="./chuyen-muc.html?muc=goc-nhin"><strong>PERSPECTIVES · FORUM</strong><h2>More than headlines. Join the conversation.</h2><span>Visit the forum →</span></a><a class="feature-tile feature-gold" href="./gui-bai.html"><strong>TAKE PART</strong><h2>Share your story for editorial review.</h2><span>Submit a story →</span></a><a class="feature-tile feature-beige" href="./kham-pha.html"><strong>DISCOVER</strong><h2>Top stories, fresh headlines, and active discussions.</h2><span>Explore →</span></a></section>
<section class="block-section"><div class="section-heading"><div><span class="section-kicker">EDITORIAL / NEWS</span><h2>News & Sections</h2></div><a href="./kham-pha.html">View more →</a></div><div class="community-grid"><article class="community-card vm-final-article-card"><a href="./final-article/" class="community-thumb vm-final-article-thumb" aria-label="Read Beyond the Colour"><span>BEYOND<br>THE<br>COLOUR</span><i>THE ART OF HAIR COLOUR</i></a><div><span class="small-category">CULTURE · SPECIAL REPORT · EN / VI</span><h3><a href="./final-article/">Beyond the Colour</a></h3><p>Behind Hanoi’s bold hair colours — the craft, the people, and the identity behind every transformation.</p><small>VietMuse Editorial Team · <time datetime="2026-12-17">17/12/2026</time></small></div></article>${news.slice(0,8).map(card).join('')||''}</div></section><section class="block-section"><div class="section-heading"><div><span class="section-kicker">READERS / FORUM</span><h2>Community Perspectives</h2></div><a href="./gui-bai.html">Share your perspective →</a></div><div class="community-grid">${forum.slice(0,6).map(card).join('')||'<p class="empty-copy">No forum submissions have been approved yet.</p>'}</div></section>
<section class="block-section"><div class="section-heading"><div><span class="section-kicker">POPULAR / ENGAGEMENT</span><h2>Popular & Discussed</h2></div></div><div class="ranked-columns"><div><h3>MOST READ</h3>${topViews.map((p,i)=>ranked(p,'views',i)).join('')}</div><div><h3>MOST DISCUSSED</h3>${topComments.map((p,i)=>ranked(p,'comments',i)).join('')}</div></div></section></div>`}
function archives(){
 const c=new URLSearchParams(location.search).get('muc')||'goc-nhin';
 const kind=c==='goc-nhin'?'forum':'news';
 const sortChoice='updated';
 const a=list(kind,c,sortChoice);
 return shell(category(c),c==='goc-nhin'?'THE FORUM / READER VOICES':'SECTION / EDITORIAL',c==='goc-nhin'?'Reader perspectives are reviewed before publication.':'These news stories are published by the editorial team.',
 `${c==='goc-nhin'?'<div class="notice-panel">Have a perspective to share? <a href="./gui-bai.html">Submit a perspective →</a></div>':''}
 <div class="sort-toolbar vm-category-toolbar"><label for="v3-category-sort">Sort stories<select id="v3-category-sort" aria-label="Sort stories in this category"><option value="updated" selected>Recently Updated</option><option value="views">Most Read</option></select></label><span class="vm-sort-help">${a.length} ${a.length===1?'story':'stories'}</span></div>
 <div class="community-grid" id="v3-category-list">${a.map(card).join('')||'<p>No stories in this section yet.</p>'}</div>`)
}
function refreshCategory(){
 const grid=$('#v3-category-list');if(!grid)return;
 const c=new URLSearchParams(location.search).get('muc')||'goc-nhin';
 const sorting=$('#v3-category-sort')?.value||'updated';
 const items=list(c==='goc-nhin'?'forum':'news',c,sorting);
 grid.innerHTML=items.map(card).join('')||'<p>No stories in this section yet.</p>';
}
function searchPage(){let q=new URLSearchParams(location.search).get('q')||'';const arr=list('all').filter(p=>norm(p.title+' '+p.excerpt+' '+p.body+' '+p.author_name).includes(norm(q)));return shell('Search','SEARCH / ARCHIVE',`Results for “${q}”`, `<div class="community-grid">${arr.map(card).join('')||'<p>No matching stories found.</p>'}</div>`)}
function explore(){return shell('Most Read','DISCOVER / SORT','Browse news and perspectives by date, views, and discussion activity.',`<div class="sort-toolbar"><label>Sort by<select id="v3-sort"><option value="views" selected>Most viewed</option><option value="new">Newest</option><option value="comments">Most commented</option></select></label><label>Section<select id="v3-filter"><option value="all">All</option>${categories.map(x=>`<option value="${html(x.slug)}">${html(x.name)}</option>`).join('')}</select></label></div><div class="community-grid" id="v3-explore-list"></div><p class="muted-small">View counts are approximate and do not represent unique readers.</p>`)}
function refreshExplore(){const el=$('#v3-explore-list');if(el)el.innerHTML=list('all',filter,sort).map(card).join('')||'<p>No matching stories yet.</p>'}
function pollFields(){return `<div class="v3-options" id="v3-poll-area"><label class="checkbox-row"><input type="checkbox" name="poll_enabled" id="v3-poll-switch" checked><span>Allow readers to vote on this perspective</span></label><p class="muted-small">The default choices are Agree / Disagree. You can rename them or create up to six choices. Written responses are moderated before they appear.</p><div id="v3-options-list">${draftPoll.map((x,i)=>`<label>Option ${i+1}<input class="v3-poll-choice" maxlength="120" required value="${html(x)}"></label>`).join('')}</div><button class="outline-action" id="v3-add-option" type="button" ${draftPoll.length>=6?'disabled':''}>+ Add option</button></div>`}
function submitPage(){
 const guest=!hasRegisteredAccount();
 const success=guestReceipt?`<div class="notice-panel vm-guest-submitted" role="status"><strong>Perspective received — awaiting editorial review.</strong><p>Your reference: <code>${html(guestReceipt)}</code>. Keep this code if you want to contact the editorial team. Guest submissions have no account dashboard.</p></div>`:'';
 const introduction=guest?'<div class="notice-panel vm-guest-info"><strong>No account needed.</strong> Share your perspective as a guest; an editor will review it before it appears publicly. To track submissions and upload cover photos, <a href="./tai-khoan.html?mode=signup">create an account</a>.</div>':'<div class="notice-panel vm-guest-info">Signed in: you may attach a cover photo and track your submissions in <a href="./tai-khoan.html">My account</a>.</div>';
 const cover=guest?'<p class="muted-small vm-guest-image-note">Cover uploads are available for registered accounts. An editor can add an image when reviewing your guest submission.</p>':'<label>Cover image (optional, JPG/PNG/WebP up to 2 MB)<input type="file" name="cover" accept="image/jpeg,image/png,image/webp"></label>';
 return shell('Submit a Perspective','READER / FORUM','Share your own experiences and opinions here. Only editorial staff may publish in news sections.',`${success}${introduction}<div class="community-two-col"><form id="v3-submit" class="editor-form"><label>Pen name / author name<input name="author_name" minlength="2" maxlength="80" required placeholder="For example: Alex Nguyen"></label><label>Article language<select name="language" required><option value="vi" ${window.VIETMUSE_LANG==='vi'?'selected':''}>Tiếng Việt</option><option value="en" ${window.VIETMUSE_LANG==='en'?'selected':''}>English</option></select></label><label>Perspective headline<input name="title" minlength="8" maxlength="180" required></label><label>Summary (optional)<input name="excerpt" maxlength="400"></label><label>Article body<textarea name="body" rows="12" minlength="60" maxlength="30000" required placeholder="Share your viewpoint, reasoning, experiences, or suggestions..."></textarea></label>${cover}${pollFields()}<label class="checkbox-row"><input name="consent" type="checkbox" required><span>I own this content or have permission to use it, and I agree to editorial review before publication.</span></label><button class="primary-action" type="submit" ${ready?'':'disabled'}>Submit for review</button></form><aside class="submit-guidance"><h3>How it works</h3><ol><li>Write your perspective. No sign-in required.</li><li>Choose the language and optional poll responses.</li><li>Submit the story for editorial review.</li><li>An editor approves or rejects the submission.</li><li>Once approved, it appears in Perspectives – Forum.</li></ol><p class="muted-small">Guest posts are not immediately public. To follow your submissions later, create an account before submitting.</p></aside></div>`)
}
function accountPage(){if(!ready)return shell('Account','ACCOUNT / AUTH','Sign in to submit a story.',note);
if(!hasRegisteredAccount())return shell('Account','ACCOUNT / AUTH','Create an account with an email and password to comment, submit perspectives, and vote.',`<div class="auth-wrap"><div class="tab-switch"><button type="button" data-auth="login" class="${mode==='login'?'selected':''}">Sign in</button><button type="button" data-auth="signup" class="${mode==='signup'?'selected':''}">Create account</button></div><form id="v3-auth" class="editor-form"><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="password" type="password" minlength="6" autocomplete="${mode==='signup'?'new-password':'current-password'}" required></label><button class="primary-action" type="submit">${mode==='signup'?'Sign up':'Sign in'}</button></form><p class="muted-small">Please verify your email. Editorial access is granted only by an administrator to a verified email address.</p></div>`);
return shell('Account','ACCOUNT / MY SUBMISSIONS','Track your submitted perspectives and moderation status.',`<div class="account-welcome"><div><h2>Welcome back!</h2><p>${html(me.email)} · Role: <strong>${role==='admin'?'Administrator':role==='editor'?'Editor':'Reader'}</strong></p></div><div class="form-buttons"><a class="primary-action" href="./gui-bai.html">+ Submit a perspective</a>${activeStaff()?'<a class="outline-action" href="./duyet-bai.html">Moderation dashboard</a>':''}${activeStaff()?'<a class="primary-action" href="./quan-ly-bao.html">Newsroom · Manage articles →</a><a class="outline-action" href="./thu-vien-anh.html">Media library →</a>':''}<button id="v3-logout" class="outline-action">Sign out</button></div></div><h2 class="community-subtitle">My submissions</h2><div id="v3-my-posts">${loading}</div>`)}
function statusTxt(s){return {draft:'Draft',pending:'Pending review',published:'Published',rejected:'Reject'}[s]||s}
async function myPosts(){
  if(!hasRegisteredAccount()||!sb)return;
  const {data,error}=await sb.from('news_posts')
    .select('id,title,status,created_at,rejection_reason')
    .eq('user_id',me.id).eq('post_type','forum')
    .order('created_at',{ascending:false});
  const el=$('#v3-my-posts');
  if(!el)return;
  const isVi=window.VIETMUSE_LANG==='vi';
  if(error){
    // A missing table is not the same as an empty account. Never disguise a database error.
    const setupMissing=error.code==='PGRST205'||/could not find the table|schema cache/i.test(error.message||'');
    el.innerHTML=`<div class="notice-panel" role="alert"><strong>${isVi?'Không thể tải bài viết':'Unable to load submissions'}</strong><p>${setupMissing
      ?(isVi?'Cơ sở dữ liệu VietMuse chưa được thiết lập. Hãy nhờ quản trị viên chạy file SQL khởi tạo trong Supabase.':'VietMuse’s database has not been set up. Ask an administrator to run the setup SQL in Supabase.')
      :(isVi?'Đang có lỗi kết nối dữ liệu. Vui lòng thử lại sau.':'There is a data connection problem. Please try again later.')}</p></div>`;
    return;
  }
  if(!data||data.length===0){
    el.innerHTML=`<div class="notice-panel vm-empty-submissions"><strong>${isVi?'Chưa đăng bài':"Haven't submitted yet"}</strong><p>${isVi?'Bạn chưa gửi bài Góc nhìn nào. Hãy chia sẻ câu chuyện đầu tiên của bạn!':'You haven’t submitted any perspectives. Share your first story!'}</p><a href="./gui-bai.html">${isVi?'Gửi bài Góc nhìn →':'Submit a perspective →'}</a></div>`;
    return;
  }
  el.innerHTML=data.map(p=>`<div class="my-post-row"><div><b>${html(p.title)}</b><small>${stamp(p.created_at)}${p.rejection_reason?' · '+html(p.rejection_reason):''}</small></div><div><span class="status-pill status-${html(p.status)}">${statusTxt(p.status)}</span> ${p.status==='published'?`<a href="${path(p)}">View story →</a>`:''}</div></div>`).join('');
}
function staffForm(p=null){const newsCats=categories.filter(x=>x.slug!=='goc-nhin');return `<form id="v3-editor-form" class="editor-form v3-panel" data-id="${p?.id||''}"><h3>${p?'Edit news article':'Write a news article'}</h3><label>Author name<input name="author_name" minlength="2" maxlength="80" required value="${html(p?.author_name||'Editorial Team')}"></label><label>Editor (optional)<input name="editor_name" maxlength="100" value="${html(p?.editor_name||'')}"></label><label>Translator (optional)<input name="translator_name" maxlength="100" value="${html(p?.translator_name||'')}"></label><label>Headline<input name="title" minlength="8" maxlength="180" required value="${html(p?.title||'')}"></label><label>Section<select name="category">${newsCats.map(c=>`<option value="${html(c.slug)}" ${p?.category===c.slug?'selected':''}>${html(c.name)}</option>`).join('')}</select></label><label>Article language<select name="language"><option value="vi" ${(p?.language||window.VIETMUSE_LANG)==='vi'?'selected':''}>Tiếng Việt</option><option value="en" ${(p?.language||window.VIETMUSE_LANG)==='en'?'selected':''}>English</option></select></label><label>Summary (optional)<textarea name="excerpt" maxlength="400" rows="3">${html(p?.excerpt||'')}</textarea></label><label>Article body<textarea name="body" minlength="60" maxlength="30000" required rows="13">${html(p?.body||'')}</textarea></label><label>Cover image HTTPS URL (optional)<input name="cover_url" type="url" value="${html(p?.cover_url||'')}" placeholder="https://..."></label><label>Or upload an image (JPEG/PNG/WebP, max 2 MB)<input type="file" name="cover" accept="image/jpeg,image/png,image/webp"></label><div class="form-buttons"><button class="outline-action" type="submit" name="saveas" value="draft">Save draft</button><button class="outline-action" type="submit" name="saveas" value="pending">Send for review</button><button class="primary-action" type="submit" name="saveas" value="published">Publish</button>${p?'<button class="outline-action" type="button" id="v3-cancel-edit">Cancel editing</button>':''}</div></form>`}
function modPost(p){const isForum=p.post_type==='forum';return `<details class="moderate-item" data-row="${p.id}"><summary><span class="status-pill status-${html(p.status)}">${statusTxt(p.status)}</span> ${html(p.title)} <small>${isForum?'Forum':'News'} · ${stamp(p.created_at)}</small></summary><form class="editor-form v3-review" data-id="${p.id}"><label>Headline<input name="title" required minlength="8" maxlength="180" value="${html(p.title)}"></label><label>Pen name<input name="author_name" required minlength="2" maxlength="80" value="${html(p.author_name)}"></label><label>Summary (optional)<textarea name="excerpt" maxlength="400">${html(p.excerpt)}</textarea></label><label>Article body<textarea name="body" rows="9" required minlength="60" maxlength="30000">${html(p.body)}</textarea></label><label>Rejection reason<input name="rejection_reason" maxlength="600" value="${html(p.rejection_reason||'')}"></label>${isForum?`<p class="muted-small">Perspectives · ${p.poll_enabled?'Voting enabled':'Voting disabled'} · <span data-options-of="${p.id}">Checking poll options…</span></p>`:''}<div class="form-buttons"><button type="button" class="primary-action" data-review="published" data-id="${p.id}">Save & Approve</button><button type="button" class="outline-action" data-review="save" data-id="${p.id}">Save changes</button><button type="button" class="outline-action" data-review="rejected" data-id="${p.id}">Reject</button><button type="button" class="outline-action" data-delete="${p.id}">Delete permanently</button>${!isForum?`<button type="button" class="outline-action" data-edit-news="${p.id}">Open in editor</button>`:''}</div></form></details>`}
function adminPage(){if(!ready)return shell('Editorial Team','ADMIN / CMS','Manage reporting and community discussions.',note);if(!me)return shell('Editorial Team','ADMIN / CMS','You must sign in.',`<p><a href="./tai-khoan.html">Sign in →</a></p>`);if(!activeStaff())return shell('Editorial Team','ADMIN / CMS','Access denied.',`<div class="notice-panel">Only editors and administrators assigned to verified email addresses can access this dashboard.</div>`);
return shell('Editorial Dashboard','EDITOR / CMS','Create, edit, delete, and publish news; review reader perspectives and comments.',`<div class="notice-panel"><a href="./quan-ly-bao.html">Open Newsroom → Manage all articles, categories, photos, views & credits</a> · <a href="./soan-bai-song-ngu.html">Write VI + EN</a></div><div class="v3-stats"><div><b id="v3-count-news">–</b><span>News articles</span></div><div><b id="v3-count-forum">–</b><span>Forum posts</span></div><div><b id="v3-count-wait">–</b><span>Pending</span></div></div><div class="v3-admin-grid"><section><h2 class="community-subtitle">1. Write / Edit news</h2><div id="v3-staff-editor"><a class="primary-action" href="./soan-bai-song-ngu.html">VI + EN · Open bilingual news editor →</a></div></section><section><h2 class="community-subtitle">2. Review / Manage stories</h2><div class="sort-toolbar"><label>Status<select id="v3-admin-status"><option value="all">All</option><option value="pending">Pending</option><option value="draft">Draft</option><option value="published">Published</option><option value="rejected">Rejected</option></select></label><label>Content type<select id="v3-admin-type"><option value="all">All</option><option value="news">News articles</option><option value="forum">Perspectives</option></select></label></div><div id="v3-moderate-posts">${loading}</div></section></div><section class="block-section"><h2 class="community-subtitle">3. Comments & opinions awaiting review</h2><div id="v3-moderate-comments">${loading}</div></section>${role==='admin'?`<section class="block-section"><h2 class="community-subtitle">4. Manage editorial access</h2><form id="v3-grant" class="editor-form v3-role-form"><label>Verified email address<input type="email" name="email" required placeholder="editor@example.com"></label><label>Role<select name="role"><option value="editor">Editor</option><option value="admin">Administrator</option></select></label><button class="primary-action" type="submit">Grant / change role</button></form><div id="v3-roles">${loading}</div><p class="muted-small">Supabase checks email verification before the role takes effect. Never assign roles through client-side JavaScript.</p></section>`:''}<section class="block-section"><h2 class="community-subtitle">5. Import 18 legacy demo stories</h2><p class="muted-small">Import the old sample stories as editable CMS drafts. Each is labeled [DEMO] and must be fact-checked or replaced before public publication.</p><button id="v3-import" class="outline-action" type="button">Import demo stories as drafts</button></section>`)}
async function loadRoles(){if(role!=='admin')return;const {data,error}=await sb.from('news_roles').select('*').order('email');let el=$('#v3-roles');if(!el)return;el.innerHTML=error?html(error.message):(data||[]).map(r=>`<div class="my-post-row"><span>${html(r.email)} · <b>${html(r.role)}</b></span><button class="outline-action" type="button" data-revoke="${html(r.email)}">Revoke access</button></div>`).join('')||'<p>No authorized emails yet.</p>'}
let staffPosts=[],staffComments=[];
async function loadAdmin(){if(!sb||!activeStaff())return;const [p,c]=await Promise.all([sb.from('news_posts').select('*').order('created_at',{ascending:false}).limit(200),sb.from('news_comments').select('*').eq('status','pending').order('created_at',{ascending:true}).limit(200)]);
if(p.error)alertUI('Post error: '+p.error.message,true);else staffPosts=p.data||[];
if(c.error)alertUI('Comment error: '+c.error.message,true);else staffComments=c.data||[];
$('#v3-count-news').textContent=staffPosts.filter(x=>x.post_type==='news').length;$('#v3-count-forum').textContent=staffPosts.filter(x=>x.post_type==='forum').length;$('#v3-count-wait').textContent=staffPosts.filter(x=>x.status==='pending').length+staffComments.length;
renderStaffPosts();const el=$('#v3-moderate-comments');if(el)el.innerHTML=staffComments.map(x=>`<div class="comment-moderation"><p><b>${html(x.display_name)}</b> · ${x.kind==='opinion'?'Forum opinion':'News comment'} · <small>${stamp(x.created_at)}</small></p><blockquote>${html(x.body)}</blockquote><div class="form-buttons"><button type="button" class="primary-action" data-mod-comment="published" data-id="${x.id}">Approve</button><button type="button" class="outline-action" data-mod-comment="rejected" data-id="${x.id}">Reject</button><button type="button" class="outline-action" data-delete-comment="${x.id}">Delete</button></div></div>`).join('')||'<p>No comments or opinions awaiting review.</p>';loadRoles()}
async function renderStaffPosts(){const el=$('#v3-moderate-posts');if(!el)return;let status=$('#v3-admin-status')?.value||'all',type=$('#v3-admin-type')?.value||'all';const ps=staffPosts.filter(x=>(status==='all'||x.status===status)&&(type==='all'||x.post_type===type));el.innerHTML=ps.map(modPost).join('')||'<p>No matching posts.</p>';for(const p of ps.filter(x=>x.post_type==='forum'&&x.poll_enabled)){let {data}=await sb.from('news_poll_options').select('label').eq('post_id',p.id).order('position');let s=$(`[data-options-of="${p.id}"]`);if(s)s.textContent=(data||[]).map(x=>x.label).join(' / ')||'No poll options available'}}
async function fetchPosts(){
 if(!sb){publicLoadError='connection unavailable';return false;}
 const [a,b]=await Promise.all([
   sb.from('news_posts').select('*').eq('status','published').order('published_at',{ascending:false}).limit(200),
   sb.from('news_metrics').select('*').limit(500)
 ]);
 if(a.error){
   publicLoadError=a.error.message||'database request failed';
   console.warn('VietMuse: could not load published articles:',publicLoadError);
   return false;
 }
 allPosts=a.data||[];
 metrics=b.error?{}:Object.fromEntries((b.data||[]).map(x=>[x.post_id,x]));
 if(b.error)console.warn('VietMuse: metrics unavailable:',b.error.message);
 publicLoadError=null;
 return true;
}
async function uploadCover(file){if(!file||!file.size)return null;if(!me)throw Error('You must sign in.');if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2*1024*1024)throw Error('Only JPG, PNG, or WebP images up to 2 MB are accepted.');const suffix={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'}[file.type],fileKey=`${me.id}/${crypto.randomUUID()}.${suffix}`;const {error}=await sb.storage.from('news-covers').upload(fileKey,file,{contentType:file.type,upsert:false});if(error)throw Error('Image upload failed: '+error.message+' (please create the news-covers storage bucket)');return sb.storage.from('news-covers').getPublicUrl(fileKey).data.publicUrl}
async function sendForum(form){
 if(!sb||guestSubmitting)return;
 const button=form.querySelector('button[type=submit]');
 const fd=new FormData(form);
 const poll=Boolean(fd.get('poll_enabled'));
 const choices=$$('.v3-poll-choice',form).map(x=>x.value.trim()).filter(Boolean);
 if(poll&&(choices.length<2||choices.length>6||new Set(choices.map(norm)).size!==choices.length))return alertUI('Polls require 2–6 unique choices.',true);
 // Only create an anonymous Auth session after the visitor has actively submitted.
 // Supabase RLS still validates user_id and forces guest articles to stay pending.
 guestSubmitting=true;
 button.disabled=true;
 try{
   const coverFile=fd.get('cover');
   if(!hasRegisteredAccount()&&coverFile?.size)throw Error('Guest image uploads are disabled. Please create an account to attach a photo.');
   if(!me){
     const {data,error}=await sb.auth.signInAnonymously();
     if(error){
       const disabled=/anonymous.*(disabled|not enabled)|anonymous provider|signups not allowed/i.test(error.message||'');
       throw Error(disabled?'Guest submission has not been enabled in Supabase yet. Ask an administrator to enable Anonymous Sign-ins under Authentication > Providers.':error.message);
     }
     me=data?.user||null;
     if(!me)throw Error('Unable to create a secure guest session. Please retry.');
     role='reader';
   }
   const cover=hasRegisteredAccount()?await uploadCover(coverFile):null;
   const {data:p,error}=await sb.from('news_posts').insert({user_id:me.id,post_type:'forum',category:'goc-nhin',language:String(fd.get('language')||window.VIETMUSE_LANG),title:String(fd.get('title')).trim(),author_name:String(fd.get('author_name')).trim(),excerpt:String(fd.get('excerpt')).trim(),body:String(fd.get('body')).trim(),cover_url:cover,poll_enabled:poll,status:'pending'}).select('id').single();
   if(error)throw Error(error.message);
   guestReceipt=isGuestUser()?p.id:'';
   if(poll){
     const {error:e2}=await sb.from('news_poll_options').insert(choices.map((label,i)=>({post_id:p.id,label,position:i+1})));
     if(e2)throw Error('The story is pending, but its poll choices could not be saved: '+e2.message+'; please contact an editor.');
   }
   draftPoll=['Agree','Disagree'];
   $('#page-content').innerHTML=submitPage();
   alertUI('Your perspective has been submitted and is awaiting review.');
 }catch(err){alertUI(err.message||'Unable to submit. Please try again.',true)}
 finally{guestSubmitting=false;button.disabled=false;window.VietMuseI18n?.schedule?.()}
}
async function saveNews(form,submitter){if(!sb||!activeStaff())return;const fd=new FormData(form),id=form.dataset.id,status=submitter?.value||'draft';try{let cover=String(fd.get('cover_url')||'').trim()||null,uploaded=await uploadCover(fd.get('cover'));if(uploaded)cover=uploaded;if(cover&&!isUrl(cover))throw Error('Cover images must use an HTTPS URL.');const record={post_type:'news',category:String(fd.get('category')),language:String(fd.get('language')||window.VIETMUSE_LANG),author_name:String(fd.get('author_name')).trim(),editor_name:String(fd.get('editor_name')||'').trim()||null,translator_name:String(fd.get('translator_name')||'').trim()||null,title:String(fd.get('title')).trim(),excerpt:String(fd.get('excerpt')).trim(),body:String(fd.get('body')).trim(),cover_url:cover,poll_enabled:false,status};
const q=id?sb.from('news_posts').update(record).eq('id',id):sb.from('news_posts').insert({...record,user_id:me.id});const {error}=await q;if(error)throw Error(error.message);alertUI(status==='published'?'News article published.':status==='pending'?'Sent for review.':'Draft saved.');$('#v3-staff-editor').innerHTML=staffForm();await loadAdmin();await refreshPublic();}catch(e){alertUI(e.message,true)}}
async function review(id,action){let form=$(`.v3-review[data-id="${id}"]`);if(!form)return;const fd=new FormData(form);let record={title:String(fd.get('title')).trim(),author_name:String(fd.get('author_name')).trim(),excerpt:String(fd.get('excerpt')).trim(),body:String(fd.get('body')).trim()};if(action!=='save'){record.status=action;record.rejection_reason=action==='rejected'?String(fd.get('rejection_reason')||'').trim()||'Does not meet our submission guidelines.':null}const {error}=await sb.from('news_posts').update(record).eq('id',id);if(error)return alertUI(error.message,true);alertUI(action==='published'?'Story approved!':action==='rejected'?'Story rejected.':'Changes saved.');await loadAdmin();await refreshPublic()}
async function deletePost(id){if(!confirm('Permanently delete this story and its associated comments and votes? This cannot be undone.'))return;const {error}=await sb.from('news_posts').delete().eq('id',id);if(error)return alertUI(error.message,true);alertUI('Story deleted.');await loadAdmin();await refreshPublic()}
async function reviewComment(id,status,del=false){if(del&&!confirm('Permanently delete this comment?'))return;const res=del?await sb.from('news_comments').delete().eq('id',id):await sb.from('news_comments').update({status}).eq('id',id);if(res.error)return alertUI(res.error.message,true);alertUI('Comment reviewed.');await loadAdmin();await refreshPublic()}
async function grantRole(form){if(role!=='admin')return;let fd=new FormData(form),email=String(fd.get('email')).trim().toLowerCase(),newRole=String(fd.get('role'));if(!confirm(`Grant the role ${newRole} to ${email}?`))return;const {error}=await sb.from('news_roles').upsert({email,role:newRole},{onConflict:'email'});if(error)return alertUI(error.message,true);alertUI('Editorial access list updated.');form.reset();loadRoles()}
async function revokeRole(email){if(!confirm('Revoke access for '+email+'?'))return;if(me.email.toLowerCase()===email)return alertUI('Do not remove your own administrator role before assigning another administrator.',true);const {error}=await sb.from('news_roles').delete().eq('email',email);if(error)return alertUI(error.message,true);alertUI('Access revoked.');loadRoles()}
async function importOld(){if(!activeStaff()||!confirm('Import V2 demo articles as editable CMS drafts? These are fictional sample stories.'))return;const legacy=window.ARTICLES||[];if(!legacy.length)return alertUI('No V2 demo stories found.',true);let ok=0;for(const a of legacy){const record={user_id:me.id,post_type:'news',category:a.category==='goc-nhin'?'van-hoa':a.category,language:window.VIETMUSE_LANG,author_name:String(a.author||'Editorial Team').slice(0,80),title:('[DEMO] '+a.title).slice(0,180),excerpt:String(a.excerpt).slice(0,400),body:Array.isArray(a.body)?a.body.join('\n\n'):String(a.body),cover_url:null,poll_enabled:false,status:'draft'};if(record.body.length<60)record.body+='\n\nThis sample story is for website design only and is not verified reporting.';const {error}=await sb.from('news_posts').insert(record);if(!error)ok++}alertUI(`Imported ${ok}/${legacy.length} demo stories as private drafts.`);loadAdmin()}
function commentArea(p){const forum=p.post_type==='forum';return `<section class="comments-section"><div class="section-heading"><div><span class="section-kicker">${forum?'YOUR PERSPECTIVE / FORUM':'READER / COMMENTS'}</span><h2>${forum?'Add your perspective':'Comments'}</h2><p>All responses are moderated before they appear publicly.</p></div></div><div id="v3-comments">${loading}</div>${hasRegisteredAccount()?`<form class="editor-form comment-form" id="v3-comment" data-id="${p.id}"><label>Display name<input name="display_name" minlength="2" maxlength="60" required></label><label>${forum?'Your perspective':'Your comment'}<textarea name="body" minlength="3" maxlength="2000" required rows="4"></textarea></label><button class="primary-action" type="submit">${forum?'Submit perspective for review':'Submit comment for review'}</button></form>`:`<p class="notice-panel">Please <a href="./tai-khoan.html">sign in</a> to ${forum?'share your perspective':'comment'}.</p>`}</section>`}
async function loadComments(p){const el=$('#v3-comments');if(!el||!sb)return;const {data,error}=await sb.from('news_comments').select('*').eq('post_id',p.id).order('created_at',{ascending:false}).limit(150);el.innerHTML=error?html(error.message):(data||[]).map(c=>`<article class="reader-comment"><div><b>${html(c.display_name)}</b><small>${stamp(c.created_at)}</small>${c.status!=='published'?`<span class="status-pill status-${html(c.status)}">${statusTxt(c.status)}</span>`:''}</div><p>${html(c.body)}</p></article>`).join('')||'<p class="muted-small">No approved comments yet.</p>'}
function pollArea(p,options){return `<section class="vote-box"><h3>Perspective poll</h3><p>Each account may select one option and change its vote later.</p><div class="v3-vote-grid">${options.map(o=>`<button type="button" class="vote-btn" data-choice="${o.id}" data-post-id="${p.id}" ${hasRegisteredAccount()?'':'disabled'}>${html(o.label)} <b data-count="${o.id}">0</b></button>`).join('')}</div><p class="muted-small">${hasRegisteredAccount()?'These results reflect voluntary participation, not a representative survey.':'Sign in to vote.'}</p></section>`}
async function loadPoll(p){const {data:opts,error}=await sb.from('news_poll_options').select('*').eq('post_id',p.id).order('position');const el=$('#v3-poll');if(!el)return;if(error){el.textContent=error.message;return}el.innerHTML=pollArea(p,opts||[]);await updatePoll(p.id)}
async function updatePoll(id){let [s,v]=await Promise.all([sb.rpc('news_poll_summary',{p_post_id:id}),hasRegisteredAccount()?sb.from('news_votes').select('option_id').eq('post_id',id).eq('user_id',me.id).maybeSingle():Promise.resolve({data:null})]);for(const c of s.data||[]){let el=$(`[data-count="${c.option_id}"]`);if(el)el.textContent=Number(c.total).toLocaleString('en-GB')}
$$('[data-choice]').forEach(b=>b.classList.toggle('selected',b.dataset.choice===v.data?.option_id))}
// VietMuse V27: one editorial Crowd Poll shared by VI and EN article versions.
function crowdPollMarkup(info){
 const lang=window.VIETMUSE_LANG==='vi'?'vi':'en';
 const total=Number(info.total_votes||0),mine=info.my_vote;
 // All readers may choose. The session is created only after an actual click.
 const options=(Array.isArray(info.choices)?info.choices:[]).map(item=>{
   const n=Number(item.votes||0),pct=total?Math.round(100*n/total):0;
   const index=Number(item.index),selected=mine!==null&&mine!==undefined&&Number(mine)===index;
   return `<button type="button" class="vm-crowd-choice${selected?' selected':''}" data-crowd-choice="${index}" aria-pressed="${selected?'true':'false'}"><span class="vm-crowd-choice-head"><span>${html(item[lang]||'')}</span><b>${pct}%</b></span><span class="vm-crowd-track"><span style="width:${pct}%"></span></span><small>${n.toLocaleString(lang==='vi'?'vi-VN':'en-GB')} ${lang==='vi'?'lượt chọn':'votes'}</small></button>`;
 }).join('');
 const foot=lang==='vi'?'lượt tham gia · Mỗi tài khoản hoặc phiên khách có một phiếu và được đổi lựa chọn.':'participants · One vote per account or guest session; you may change your choice.';
 const note=lang==='vi'?'Không cần đăng nhập. Khi khách bình chọn, hệ thống tự tạo phiên ẩn danh. Kết quả không đại diện cho toàn bộ độc giả.':'No sign-in required. Guests receive an anonymous session when voting. Results are not a representative survey.';
 return `<section class="vote-box vm-crowd-poll"><span class="vm-crowd-kicker">VIETMUSE / CROWD POLL</span><h3>${html(info[lang==='vi'?'question_vi':'question_en']||'')}</h3><p>${lang==='vi'?'Quan điểm của bạn là gì?':'What do you think?'}</p><div class="vm-crowd-options">${options}</div><p class="vm-crowd-foot">${total.toLocaleString(lang==='vi'?'vi-VN':'en-GB')} ${foot}</p><p class="vm-crowd-note">${note}</p></section>`;
}
async function loadCrowdPoll(p){
 const mount=$('#v3-crowd-poll');if(!mount||!p.translation_group||!sb)return;
 const {data,error}=await sb.rpc('news_crowd_get',{p_group:p.translation_group});
 if(!mount.isConnected)return;
 if(error){console.warn('VietMuse Crowd Poll unavailable:',error.message);mount.hidden=true;return;}
 if(!data){mount.hidden=true;mount.innerHTML='';return;}
 mount.innerHTML=crowdPollMarkup(data);mount.hidden=false;
}
async function castCrowdVote(index){
 if(crowdVoteSubmitting||!sb||!currentPost?.translation_group||!Number.isInteger(index))return;
 const post=currentPost;
 crowdVoteSubmitting=true;
 const buttons=$$('[data-crowd-choice]');buttons.forEach(b=>b.disabled=true);
 try{
   // Keep a registered user's identity. Never replace a live account with an anonymous one.
   if(!me){
     const {data:sessionInfo,error:sessionError}=await sb.auth.getSession();
     if(sessionError)throw sessionError;
     if(sessionInfo?.session?.user)me=sessionInfo.session.user;
   }
   if(!me){
     // V24 uses the same feature for guest Forum submissions.
     const {data,error}=await sb.auth.signInAnonymously();
     if(error){
       const vi=window.VIETMUSE_LANG==='vi';
       throw new Error((vi?'Không thể tạo phiên khách để bình chọn. Hãy bật Anonymous Sign-ins trên Supabase. ':'Unable to create a guest voting session. Enable Anonymous Sign-ins in Supabase. ')+error.message);
     }
     me=data?.user||data?.session?.user||null;
     if(!me)throw new Error(window.VIETMUSE_LANG==='vi'?'Không thể xác nhận phiên khách. Vui lòng thử lại.':'Guest session could not be verified. Please try again.');
   }
   // Server-side RPC validates the actual Supabase Auth UID, poll visibility and choice.
   const {error}=await sb.rpc('news_crowd_vote',{p_group:post.translation_group,p_choice_index:index});
   if(error)throw error;
   alertUI(window.VIETMUSE_LANG==='vi'?'Đã ghi nhận bình chọn!':'Vote recorded!');
   // Re-read aggregate counts and the voter's own selection.
   if(currentPost?.id===post.id)await loadCrowdPoll(post);
 }catch(error){
   console.warn('VietMuse Crowd Poll vote failed:',error);
   alertUI(error?.message||(window.VIETMUSE_LANG==='vi'?'Không thể lưu phiếu. Hãy thử lại.':'Unable to save your vote. Please retry.'),true);
 }finally{
   crowdVoteSubmitting=false;
   buttons.forEach(b=>{if(b.isConnected)b.disabled=false});
 }
}
// V28: automatically recommend relevant published articles at the end of the story.
function relatedStoriesMarkup(current){
  const matches=window.VMRelatedStories?.recommend(current,allPosts,metrics,3)||[];
  if(!matches.length)return '';
  const vi=(current.language||window.VIETMUSE_LANG)==='vi';
  const title=vi?'Có thể bạn quan tâm':'You might also like';
  const intro=vi?'Những câu chuyện liên quan đến chủ đề bạn vừa đọc.':'More stories related to what you have just read.';
  const cards=matches.map(({article:p,reason})=>{
    const why=reason==='topic'?(vi?'Cùng chủ đề':'Related topic'):(vi?'Cùng chuyên mục':'Same section');
    const meta=`${html(category(p.category))} · ${stamp(p.published_at||p.created_at)}`;
    return `<article class="vm-related-card"><a class="vm-related-cover" href="${path(p)}" aria-label="${html(p.title)}">${articlePic(p,'vm-related-image')}</a><div class="vm-related-copy"><span class="vm-related-reason">${why}</span><span class="vm-related-meta">${meta}</span><h3><a href="${path(p)}">${html(p.title)}</a></h3><a class="vm-related-read" href="${path(p)}">${vi?'Đọc bài':'Read story'} <span aria-hidden="true">→</span></a></div></article>`;
  }).join('');
  return `<section class="vm-related-stories" aria-labelledby="vm-related-heading"><div class="vm-related-heading"><div><span class="vm-related-eyebrow">VIETMUSE / ${vi?'ĐỌC THÊM':'MORE STORIES'}</span><h2 id="vm-related-heading">${title}</h2><p>${intro}</p></div><a href="./chuyen-muc.html?muc=${encodeURIComponent(current.category)}">${vi?'Xem chuyên mục':'Browse section'} <span aria-hidden="true">→</span></a></div><div class="vm-related-grid">${cards}</div></section>`;
}
async function viewArticle(){const id=new URLSearchParams(location.search).get('id');if(!id||!sb){$('#page-content').innerHTML=shell('Article','ARTICLE','',note);return}const {data:p,error}=await sb.from('news_posts').select('*').eq('id',id).maybeSingle();if(error||!p){$('#page-content').innerHTML=shell('Story not found','ARTICLE','This story is still pending approval or has been deleted.','<a href="./index.html">Home →</a>');return}currentPost=p;document.body.dataset.articleLanguage=p.language||'';document.title=p.title+' | '+window.SITE.name;
// Language switching is handled exclusively by the site-wide VI/EN control.
// Keep the paired post URL as a data attribute, never render a duplicate link.
delete document.body.dataset.translationVi;
delete document.body.dataset.translationEn;
if(p.post_type==='news'&&p.translation_group){
  const otherLang=p.language==='vi'?'en':'vi';
  const {data:other,error:translationError}=await sb.from('news_posts').select('id').eq('translation_group',p.translation_group).eq('language',otherLang).eq('status','published').maybeSingle();
  if(!translationError&&other?.id){
    document.body.dataset[otherLang==='vi'?'translationVi':'translationEn'] = `./bai-ban-doc.html?id=${encodeURIComponent(other.id)}`;
  }
}
// If a reader lands on the other language's direct URL, respect their VI/EN preference.
const desiredLanguage=window.VIETMUSE_LANG;
if(p.language&&p.language!==desiredLanguage){
  const translatedUrl=document.body.dataset[desiredLanguage==='vi'?'translationVi':'translationEn'];
  if(translatedUrl){location.replace(translatedUrl);return;}
}
let sourceLink='';
if(p.source_url){try{const u=new URL(p.source_url);if(u.protocol==='https:'){sourceLink=`<p class="vm-article-source">Source / Nguồn: <a rel="noopener noreferrer" target="_blank" href="${html(u.href)}">${html(p.source_name||u.hostname)}</a></p>`}}catch{}}
$('#page-content').innerHTML=`<div class="shell inner-page reader-article v3"><p class="breadcrumbs"><a href="./index.html">Home</a> › <a href="./chuyen-muc.html?muc=${html(p.category)}">${html(category(p.category))}</a></p><header class="reader-head"><span class="small-category">${p.post_type==='forum'?'PERSPECTIVES · FORUM':html(category(p.category))}</span><h1>${html(p.title)}</h1>${p.excerpt?.trim()?`<p>${html(p.excerpt)}</p>`:''}${articleCredits(p)}${sourceLink}${p.status!=='published'?`<span class="status-pill status-${html(p.status)}">${statusTxt(p.status)} · not public</span>`:''}</header>${p.cover_url?articlePic(p,'reader-cover'):''}<div class="reader-body">${renderStoryBody(p.body)}<p class="editorial-disclaimer">${p.post_type==='forum'?'This reader submission has been reviewed. Its views do not necessarily represent the editorial team.':'This story is managed by the editorial team.'}</p>${p.status==='published'&&p.post_type==='forum'&&p.poll_enabled?`<div id="v3-poll">${loading}</div>`:''}${p.status==='published'&&p.post_type==='news'&&p.translation_group?'<div id="v3-crowd-poll" hidden></div>':''}${p.status==='published'?commentArea(p):''}</div>${p.status==='published'?relatedStoriesMarkup(p):''}</div>`;
if(p.status==='published'){loadComments(p);if(p.post_type==='forum'&&p.poll_enabled)loadPoll(p);if(p.post_type==='news'&&p.translation_group)loadCrowdPoll(p);let token=null;try{token=localStorage.getItem('v3-visitor')||crypto.randomUUID();localStorage.setItem('v3-visitor',token)}catch{}if(token)sb.rpc('news_track_view',{p_post_id:p.id,p_token:token})}}
async function sendComment(form){if(!hasRegisteredAccount()||!currentPost)return alertUI('Sign in is required.',true);let fd=new FormData(form),record={post_id:currentPost.id,user_id:me.id,display_name:String(fd.get('display_name')).trim(),body:String(fd.get('body')).trim(),kind:currentPost.post_type==='forum'?'opinion':'comment',status:'pending'};let {error}=await sb.from('news_comments').insert(record);if(error)return alertUI(error.message,true);form.reset();alertUI('Submitted. Your response is awaiting review.');loadComments(currentPost)}
async function vote(id,optionId){if(!hasRegisteredAccount())return alertUI('Sign in to vote.',true);const {error}=await sb.from('news_votes').upsert({post_id:id,user_id:me.id,option_id:optionId},{onConflict:'post_id,user_id'});if(error)return alertUI(error.message,true);alertUI('Your vote has been recorded.');updatePoll(id)}
async function auth(form){const fd=new FormData(form),email=String(fd.get('email')).trim(),password=String(fd.get('password'));let res=mode==='login'?await sb.auth.signInWithPassword({email,password}):await sb.auth.signUp({email,password,options:{emailRedirectTo:new URL('./xac-minh.html',location.href).href}});if(res.error)return alertUI(res.error.message,true);if(mode==='signup'&&!res.data.session)return alertUI('Sign-up submitted. Verify your email, then sign in.');await reloadUser();alertUI('Signed in successfully.')}
async function reloadUser(skipRender=false){if(!sb)return;const {data}=await sb.auth.getUser();me=data?.user||null;role='reader';if(hasRegisteredAccount()){const r=await sb.rpc('news_my_role');if(!r.error)role=r.data||'reader'}const a=$('#login-top-link');if(a)a.textContent=hasRegisteredAccount()?'Account ✓':'Account';const authNav=$('.mobile-nav-auth');
if(authNav){
  const header='<span class="mobile-nav-auth-label">YOUR ACCOUNT</span>';
  const staff=activeStaff()?'<a href="./quan-ly-bao.html" class="mobile-auth-staff">Newsroom · Publish articles</a><a href="./soan-bai-song-ngu.html" class="mobile-auth-staff">VI + EN · Bilingual editor</a><a href="./thu-vien-anh.html" class="mobile-auth-staff">Media Library · Upload images</a><a href="./duyet-bai.html" class="mobile-auth-staff">Moderation dashboard</a>':'';
  authNav.innerHTML=hasRegisteredAccount()?header+'<a class="mobile-auth-login" href="./tai-khoan.html">My account</a>'+staff:header+'<a class="mobile-auth-login" href="./tai-khoan.html?mode=login">Log in</a><a class="mobile-auth-signup" href="./tai-khoan.html?mode=signup">Sign up</a>';
}
$$('.vm-staff-only').forEach(link=>link.classList.toggle('vm-is-staff',activeStaff()));const page=document.body.dataset.page;if(!skipRender){if(page==='account'){render();myPosts()}if(page==='submit'&&!guestSubmitting)render();if(page==='moderation'){render();if(activeStaff())loadAdmin()}if(page==='reader')viewArticle()}}
function podcast(){const episodes=(window.PODCASTS||[]).filter(p=>p.title&&isUrl(p.audioUrl));return shell('Podcast','LISTEN / AUDIO','Listen to episodes made or licensed by the team.',`<div class="podcast-header"><h2>Podcast Studio</h2><p>Add episodes to the PODCASTS list in assets/js/data.js.</p></div>${episodes.map((e,i)=>`<article class="podcast-entry"><small>EPISODE ${i+1}</small><h2>${html(e.title)}</h2><p>${html(e.description||'')}</p><audio controls preload="none" src="${html(e.audioUrl)}"></audio></article>`).join('')||'<p>No podcast episodes have been added yet.</p>'}`)}
function publicLoadFailure(){
 const vi=window.VIETMUSE_LANG==='vi';
 return `<div class="shell inner-page vm-public-load-error" role="alert"><div class="notice-panel"><strong>${vi?'Chưa tải được bài báo':'Unable to load stories'}</strong><p>${vi?'VietMuse đang gặp sự cố kết nối dữ liệu. Xin thử lại sau giây lát.':'VietMuse could not connect to its newsroom. Please try again shortly.'}</p><button class="primary-action" id="vm-retry-public" type="button">${vi?'Tải lại bài báo':'Retry loading stories'}</button></div></div>`;
}
function render(){
 const page=document.body.dataset.page,root=$('#page-content');
 if(!root)return;
 const isPublic=['home','category','search','explore'].includes(page);
 if(!ready){
   root.innerHTML=isPublic?publicLoadFailure():(['submit','account','moderation','reader'].includes(page)?shell('Data connection','SETUP / REQUIRED','Account features require a Supabase connection.',note):root.innerHTML);
   window.VietMuseI18n?.translateNow?.();
   return;
 }
 if(isPublic&&publicLoadError){root.innerHTML=publicLoadFailure();window.VietMuseI18n?.translateNow?.();return;}
 switch(page){
 case 'home':root.innerHTML=homepage();break;
 case 'category':root.innerHTML=archives();break;
 case 'search':root.innerHTML=searchPage();break;
 case 'explore':root.innerHTML=explore();refreshExplore();break;
 case 'submit':root.innerHTML=submitPage();break;
 case 'account':root.innerHTML=accountPage();break;
 case 'moderation':root.innerHTML=adminPage();break;
 case 'podcast':root.innerHTML=podcast();break;
 case 'reader':viewArticle();break;
 case 'article':root.innerHTML=shell('Demo articles moved to CMS','ARTICLE / MIGRATION','V2 example stories are only fallback sample data now.','<p>Ask an editor to import sample stories into the CMS and publish suitable material. <a href="./index.html">Back to home →</a></p>');break;
 case 'saved':root.innerHTML=shell('Saved stories','READING LIST','V2 bookmarks apply only to legacy sample articles.','<p>V3 does not yet sync new bookmarks. You can bookmark this page in your browser.</p>');break;
 }
 // Make VI translations synchronous, before the next browser paint.
 window.VietMuseI18n?.translateNow?.();
 window.VietMuseWeather?.mount?.();
}
async function refreshPublic(){await fetchPosts();const page=document.body.dataset.page;if(['home','category','search','explore'].includes(page))render()}
function attach(){document.addEventListener('click',async e=>{if(e.target.closest('#vm-retry-public')){e.preventDefault();const root=$('#page-content');if(root)root.innerHTML='<div class="shell vm-news-loading" role="status">Loading VietMuse stories…</div>';await refreshPublic();}});document.addEventListener('submit',e=>{const f=e.target;if(['v3-submit','v3-auth','v3-editor-form','v3-comment','v3-grant'].includes(f.id)){e.preventDefault();if(f.id==='v3-submit')sendForum(f);if(f.id==='v3-auth')auth(f);if(f.id==='v3-editor-form')saveNews(f,e.submitter);if(f.id==='v3-comment')sendComment(f);if(f.id==='v3-grant')grantRole(f)}});
document.addEventListener('error',e=>{if(e.target?.matches?.('img.vm-story-cover')&&!e.target.dataset.fallback){e.target.dataset.fallback='1';e.target.src='./assets/images/vietmuse-mark.webp';e.target.classList.add('vm-cover-placeholder');}},true);
document.addEventListener('change',e=>{if(e.target.id==='v3-sort'){sort=e.target.value;refreshExplore()}if(e.target.id==='v3-filter'){filter=e.target.value;refreshExplore()}if(e.target.id==='v3-category-sort'){refreshCategory()}if(['v3-admin-status','v3-admin-type'].includes(e.target.id))renderStaffPosts();if(e.target.id==='v3-poll-switch'){const group=$('#v3-options-list'),add=$('#v3-add-option');if(group)$$('input',group).forEach(x=>x.disabled=!e.target.checked);if(add)add.disabled=!e.target.checked||$$('.v3-poll-choice').length>=6}});
document.addEventListener('click',async e=>{let el=e.target.closest('[data-auth]');if(el){mode=el.dataset.auth;render();return}if(e.target.closest('#v3-logout')){await sb.auth.signOut();me=null;role='reader';render();alertUI('Signed out.');return}if(e.target.closest('#v3-add-option')){const old=$$('.v3-poll-choice');if(old.length>=6)return;$('#v3-options-list').insertAdjacentHTML('beforeend',`<label>Option ${old.length+1}<input class="v3-poll-choice" required maxlength="120"></label>`);if(old.length+1>=6)e.target.disabled=true;return}
el=e.target.closest('[data-crowd-choice]');if(el){castCrowdVote(Number(el.dataset.crowdChoice));return}el=e.target.closest('[data-choice]');if(el){vote(el.dataset.postId,el.dataset.choice);return}el=e.target.closest('[data-review]');if(el){el.disabled=true;await review(el.dataset.id,el.dataset.review);return}el=e.target.closest('[data-delete]');if(el){await deletePost(el.dataset.delete);return}el=e.target.closest('[data-mod-comment]');if(el){await reviewComment(el.dataset.id,el.dataset.modComment);return}el=e.target.closest('[data-delete-comment]');if(el){await reviewComment(el.dataset.deleteComment,'',true);return}el=e.target.closest('[data-edit-news]');if(el){const p=staffPosts.find(x=>x.id===el.dataset.editNews);if(p){location.href='./soan-bai-song-ngu.html?id='+encodeURIComponent(p.id)}return}if(e.target.closest('#v3-cancel-edit')){$('#v3-staff-editor').innerHTML=staffForm();return}if(e.target.closest('#v3-import')){await importOld();return}el=e.target.closest('[data-revoke]');if(el){await revokeRole(el.dataset.revoke);return}})}
async function init(){
 attach();
 const head=$('.topbar-note');
 if(head)head.textContent=ready?'News & perspectives · Community moderation':'Database not connected';
 if(!$('#ad-top'))$('#site-header')?.insertAdjacentHTML('afterend','<div class="shell ad-top" id="ad-top"><span>TOP ADVERTISING SPACE</span><small>No advertisements placed</small></div>');
 if(!ready){render();return;}
 const page=document.body.dataset.page;
 const isPublic=['home','category','search','explore'].includes(page);
 if(isPublic){
   // Public articles have no dependency on the visitor's login state.
   // Show the real newsroom as soon as its data arrives, never the legacy demo.
   await fetchPosts();
   render();
   void reloadUser(true).catch(err=>console.warn('VietMuse: account status unavailable',err));
 }else{
   await reloadUser(true);
   await fetchPosts();
   render();
   if(page==='account'&&hasRegisteredAccount())myPosts();
   if(page==='moderation'&&activeStaff())loadAdmin();
 }
 sb.auth.onAuthStateChange(event=>{
   if(['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event)){
     setTimeout(async()=>{
       // Auth changes update account controls, but cannot change public news data.
       // Re-rendering the homepage here caused a second visible layout jump.
       const reader=document.body.dataset.page==='reader';
       await reloadUser(isPublic || (reader && (crowdVoteSubmitting || isGuestUser())));
     },0);
   }
 });
}
document.addEventListener('DOMContentLoaded',init);
})();
