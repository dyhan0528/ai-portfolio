(() => {
  const D = window.PORTFOLIO;
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const list = D.order.map(id => D.projects[id]);
  const P = D.profile;

  const STATUS = { done: "완료", doing: "진행 중", plan: "계획 중" };
  const GROUP = { core: "핵심 프로젝트", elective: "심화 프로젝트", final: "최종 프로젝트" };
  const levelOf = id => D.levels.find(l => l.id === id);
  const num = p => p.id.toUpperCase();
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const icon = {
    arrow: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    github: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const badge = p => `<span class="status status-${p.work.status}"><span class="status-dot" aria-hidden="true"></span>${STATUS[p.work.status]}</span>`;
  const progress = (a, b, label) => `
    <div class="progress" role="progressbar" aria-valuenow="${pct(a, b)}" aria-valuemin="0" aria-valuemax="100" aria-label="${label}">
      <span style="width:${pct(a, b)}%"></span>
    </div>`;
  const safeUrl = u => (/^https?:\/\//.test(u) ? u : "");

  // ---------- 공통 ----------
  $("#logo").innerHTML = `<span class="logo-mark" aria-hidden="true">${esc(P.handle.slice(0, 2))}</span><span class="logo-text">${esc(P.handle)}</span>`;
  $("#footer").innerHTML = `
    <p>© ${new Date(D.builtAt).getFullYear()} ${esc(P.name)} (${esc(P.handle)})</p>
    <p class="muted">마지막 업데이트 ${D.builtAt.slice(0, 10).replaceAll("-", ".")}</p>`;

  // ---------- 홈 ----------
  let filter = "all";
  function card(p) {
    const lv = levelOf(p.level);
    return `
      <a class="card" href="#/projects/${p.id}">
        <div class="card-top">
          <span class="mono card-num">${num(p)}</span>
          ${badge(p)}
        </div>
        <h3 class="card-title">${esc(p.title)}</h3>
        <p class="card-desc">${esc(p.oneLiner)}</p>
        <ul class="tags" aria-label="사용 기술">${p.tags.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
        <div class="card-foot">
          <span class="card-meta"><span class="mono">${esc(lv.label)}</span> · ${GROUP[p.group]}</span>
          <span class="card-steps">${p.work.done}/${p.work.total} 단계</span>
        </div>
        ${progress(p.work.done, p.work.total, "진행 단계")}
      </a>`;
  }

  function renderGrid() {
    const items = list.filter(p => filter === "all" || p.level === filter);
    $("#grid").innerHTML = items.map(card).join("");
    document.querySelectorAll("[data-filter]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
  }

  function renderHome() {
    const done = list.filter(p => p.work.status === "done").length;
    const doing = list.filter(p => p.work.status === "doing");
    const steps = list.reduce((a, p) => [a[0] + p.work.done, a[1] + p.work.total], [0, 0]);
    const hours = list.filter(p => p.work.status === "done").reduce((a, p) => a + p.hours, 0);

    return `
      <section class="hero wrap">
        <div class="hero-text">
          <p class="mono eyebrow">AI LEARNING PORTFOLIO</p>
          <h1>${esc(P.name)}<span class="hero-handle mono">@${esc(P.handle)}</span></h1>
          <p class="hero-tagline">${esc(P.tagline)}</p>
          <p class="hero-intro">${esc(P.intro)}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#projects">프로젝트 보기 ${icon.arrow}</a>
            <a class="btn" href="#/about">소개</a>
            ${safeUrl(P.github) ? `<a class="btn" href="${esc(P.github)}" target="_blank" rel="noopener">${icon.github} GitHub</a>` : ""}
          </div>
        </div>
        <dl class="hero-stats" aria-label="학습 현황">
          <div><dt>완료한 프로젝트</dt><dd><span class="mono">${done}</span><small>/ ${list.length}</small></dd></div>
          <div><dt>진행 중</dt><dd><span class="mono">${doing.length}</span></dd></div>
          <div><dt>완료한 단계</dt><dd><span class="mono">${steps[0]}</span><small>/ ${steps[1]}</small></dd></div>
          <div><dt>누적 학습 시간</dt><dd><span class="mono">${hours}</span><small>시간</small></dd></div>
        </dl>
      </section>

      ${doing.length ? `
      <section class="wrap section">
        <h2 class="section-title">지금 만드는 중</h2>
        <div class="now">${doing.map(p => `
          <a class="now-item" href="#/projects/${p.id}">
            <span class="mono card-num">${num(p)}</span>
            <span class="now-title">${esc(p.title)}</span>
            <span class="now-steps">${p.work.done}/${p.work.total} 단계</span>
            ${icon.arrow}
          </a>`).join("")}</div>
      </section>` : ""}

      <section class="wrap section" id="journey" aria-labelledby="journey-title">
        <div class="section-head">
          <h2 class="section-title" id="journey-title">학습 여정</h2>
          <p class="section-sub">도구를 익히고, 직접 만들고, 서비스로 완성하는 세 단계로 학습합니다.</p>
        </div>
        <ol class="journey">
          ${D.levels.map((l, i) => {
            const ps = list.filter(p => p.level === l.id);
            const d = ps.filter(p => p.work.status === "done").length;
            return `
            <li class="journey-step">
              <span class="journey-num mono" aria-hidden="true">${i + 1}</span>
              <div class="journey-body">
                <p class="mono journey-label">${esc(l.label)}</p>
                <h3>${esc(l.name)}</h3>
                <p class="journey-desc">${esc(l.desc)}</p>
                <div class="journey-meter">${progress(d, ps.length, `${l.name} 진행률`)}<span>${d}/${ps.length} 완료</span></div>
                <button class="link-btn" type="button" data-jump="${l.id}">프로젝트 ${ps.length}개 보기 ${icon.arrow}</button>
              </div>
            </li>`; }).join("")}
        </ol>
      </section>

      <section class="wrap section" id="projects" aria-labelledby="projects-title">
        <div class="section-head section-head-row">
          <h2 class="section-title" id="projects-title">프로젝트</h2>
          <div class="filters" role="group" aria-label="단계별 보기">
            <button type="button" data-filter="all">전체</button>
            ${D.levels.map(l => `<button type="button" data-filter="${l.id}">${esc(l.label)}</button>`).join("")}
          </div>
        </div>
        <div class="grid" id="grid"></div>
      </section>`;
  }

  // ---------- 프로젝트 상세 ----------
  function renderProject(p, tab) {
    const lv = levelOf(p.level);
    const i = D.order.indexOf(p.id);
    const prev = D.projects[D.order[i - 1]], next = D.projects[D.order[i + 1]];
    const w = p.work;
    const gh = safeUrl(w.github), demo = safeUrl(w.demo);

    return `
      <article class="wrap detail">
        <a class="back" href="#/">${icon.back} 전체 프로젝트</a>
        <header class="detail-head">
          <p class="eyebrow"><span class="mono">${num(p)} · ${esc(lv.label)}</span> ${esc(lv.name)} · ${GROUP[p.group]}</p>
          <h1>${esc(p.title)}</h1>
          <p class="detail-lede">${esc(p.oneLiner)}</p>
          <dl class="facts">
            <div><dt>상태</dt><dd>${badge(p)}</dd></div>
            <div><dt>기간</dt><dd>${esc(w.period) || '<span class="muted">미정</span>'}</dd></div>
            <div><dt>예상 시간</dt><dd>${p.hours}시간</dd></div>
            <div><dt>난이도</dt><dd><span class="level-dots" aria-label="3단계 중 ${p.difficulty}">${[1, 2, 3].map(n => `<i class="${n <= p.difficulty ? "on" : ""}"></i>`).join("")}</span></dd></div>
          </dl>
          <ul class="tags">${p.tags.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
          ${gh || demo ? `<div class="detail-actions">
            ${demo ? `<a class="btn btn-primary" href="${esc(demo)}" target="_blank" rel="noopener">${icon.link} 결과물 보기</a>` : ""}
            ${gh ? `<a class="btn" href="${esc(gh)}" target="_blank" rel="noopener">${icon.github} 코드 보기</a>` : ""}
          </div>` : ""}
        </header>

        <div class="tabs" role="tablist" aria-label="프로젝트 내용">
          <a role="tab" class="tab" href="#/projects/${p.id}" aria-selected="${tab !== "work"}">개요</a>
          <a role="tab" class="tab" href="#/projects/${p.id}/work" aria-selected="${tab === "work"}">수행 기록 <span class="tab-count mono">${w.done}/${w.total}</span></a>
        </div>

        ${tab === "work" ? renderWork(p) : `
        <div class="doc" role="tabpanel">
          <div class="prose">
            ${p.brief.map(s => `<section id="${p.id}-${s.id}" class="doc-sec"><h2>${esc(s.title)}</h2>${s.html}</section>`).join("")}
          </div>
          <aside class="toc" aria-label="목차">
            <p class="mono toc-title">CONTENTS</p>
            <ol>${p.brief.map(s => `<li><a href="#/projects/${p.id}" data-sec="${p.id}-${s.id}">${esc(s.title)}</a></li>`).join("")}</ol>
            <a class="toc-cta" href="#/projects/${p.id}/work">수행 기록 보기 ${icon.arrow}</a>
          </aside>
        </div>`}

        <nav class="pager" aria-label="다른 프로젝트">
          ${prev ? `<a class="pager-link" href="#/projects/${prev.id}"><span class="mono">← ${num(prev)}</span><strong>${esc(prev.title)}</strong></a>` : "<span></span>"}
          ${next ? `<a class="pager-link pager-next" href="#/projects/${next.id}"><span class="mono">${num(next)} →</span><strong>${esc(next.title)}</strong></a>` : "<span></span>"}
        </nav>
      </article>`;
  }

  function renderWork(p) {
    const w = p.work;
    const blank = w.status === "plan" && w.done === 0 && w.sections.every(s => s.empty || /진행 단계/.test(s.title));
    return `
      <div class="work" role="tabpanel">
        <div class="work-meter">
          ${progress(w.done, w.total, "진행 단계")}
          <span class="mono">${pct(w.done, w.total)}%</span>
          <span class="muted">${w.done}/${w.total} 단계 완료</span>
        </div>
        ${blank ? `<p class="notice">아직 시작하지 않은 프로젝트입니다. 진행하면서 과정과 결과를 이곳에 기록합니다.</p>` : ""}
        <div class="prose">
          ${w.sections.map(s => `
            <section class="doc-sec">
              <h2>${esc(s.title)}</h2>
              ${s.empty ? `<p class="empty">아직 기록이 없습니다.</p>` : s.html}
            </section>`).join("")}
        </div>
      </div>`;
  }

  // ---------- 소개 ----------
  function renderAbout() {
    return `
      <article class="wrap about">
        <p class="mono eyebrow">ABOUT</p>
        <h1>${esc(P.name)}<span class="hero-handle mono">@${esc(P.handle)}</span></h1>
        <div class="prose">${D.about}</div>
      </article>`;
  }

  // ---------- 라우팅 ----------
  function route() {
    const h = location.hash;
    const m = h.match(/^#\/projects\/(p\d+)(?:\/(work))?/);
    const p = m && D.projects[m[1]];
    let html, title, nav;
    if (p) { html = renderProject(p, m[2]); title = `${p.title} · ${P.name}`; nav = "home"; }
    else if (h === "#/about") { html = renderAbout(); title = `소개 · ${P.name}`; nav = "about"; }
    else if (h === "" || h === "#/" || h === "#") { html = renderHome(); title = `${P.name} · AI 학습 포트폴리오`; nav = "home"; }
    else return; // #projects 같은 페이지 내 앵커는 기본 동작

    const main = $("#main");
    main.innerHTML = html;
    document.title = title;
    document.querySelectorAll("[data-nav]").forEach(a => a.toggleAttribute("aria-current", a.dataset.nav === nav));
    if (document.getElementById("grid")) renderGrid();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }

  $("#main").addEventListener("click", e => {
    const sec = e.target.closest("[data-sec]");
    if (sec) { e.preventDefault(); document.getElementById(sec.dataset.sec)?.scrollIntoView({ behavior: "smooth" }); return; }
    const f = e.target.closest("[data-filter]");
    if (f) { filter = f.dataset.filter; renderGrid(); return; }
    const j = e.target.closest("[data-jump]");
    if (j) { filter = j.dataset.jump; renderGrid(); document.getElementById("projects").scrollIntoView({ behavior: "smooth" }); return; }
    const a = e.target.closest('a[href="#projects"]');
    if (a) { e.preventDefault(); document.getElementById("projects").scrollIntoView({ behavior: "smooth" }); }
  });

  // 다크 모드 전환
  $("#themeBtn").addEventListener("click", () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  });

  window.addEventListener("hashchange", route);
  route();
})();
