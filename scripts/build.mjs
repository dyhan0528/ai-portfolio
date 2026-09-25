// content/ 의 프로젝트 브리프(brief.md)와 수행 기록(work.md)을 site/data.js 로 묶는다.
import fs from "fs";
import path from "path";
import { marked } from "marked";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONTENT = path.join(ROOT, "content");
const SITE = path.join(ROOT, "site");
const readJson = f => JSON.parse(fs.readFileSync(path.join(CONTENT, f), "utf8"));

const profile = readJson("profile.json");
const { levels, projects } = readJson("projects.json");

// 이미지 경로를 사이트 기준으로 바꾸고, 외부 링크는 새 탭으로 연다.
function render(md, id) {
  return marked.parse(md.replace(/<!--[\s\S]*?-->/g, ""), { gfm: true })
    .replace(/<img src="(?!https?:|\/)([^"]+)"/g, `<img loading="lazy" src="projects/${id}/$1"`)
    .replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
}

// "## 제목" 단위로 섹션을 나눈다.
function sections(md) {
  return md.split(/^##\s+/m).filter(s => s.trim()).map((s, i) => {
    const [title, ...rest] = s.split(/\r?\n/);
    return { id: `s${i}`, title: title.trim(), md: rest.join("\n") };
  });
}

// work.md 에서 상태, 기간, 링크, 체크리스트 진행률을 뽑는다.
function workInfo(md) {
  const field = name => (md.match(new RegExp(`^-[ \\t]*${name}[ \\t]*:[ \\t]*(.*)$`, "m")) || [])[1]?.trim() || "";
  const done = (md.match(/^\s*- \[x\]/gim) || []).length;
  const total = done + (md.match(/^\s*- \[ \]/gm) || []).length;
  const status = field("상태") || "계획 중";
  return {
    status: /완료/.test(status) ? "done" : /진행/.test(status) ? "doing" : "plan",
    period: field("기간"), github: field("GitHub"), demo: field("배포 링크"),
    done, total,
  };
}

function workTemplate(p) {
  return `## 진행 상태

- 상태: 계획 중
- 기간:
- GitHub:
- 배포 링크:

<!-- 상태는 "계획 중", "진행 중", "완료" 중 하나로 적어 주세요. -->
<!-- GitHub, 배포 링크에 주소를 적으면 프로젝트 상단에 버튼으로 표시됩니다. -->

## 진행 단계

${p.steps.map(s => `- [ ] ${s}`).join("\n")}

## 과정 기록

<!-- 날짜별로 한 일을 적어 주세요. 스크린샷은 이 폴더에 넣고 ![설명](파일명.png) 으로 첨부합니다.

### 2026.10.01
- 오늘 한 일
-->

## 어려웠던 점과 해결

<!-- 막혔던 문제, 원인, 해결 방법 -->

## 배운 점

<!-- 이 프로젝트로 새로 알게 된 것, 다음에 다르게 해볼 것 -->
`;
}

fs.rmSync(path.join(SITE, "projects"), { recursive: true, force: true });
const out = {};
for (const p of projects) {
  const dir = path.join(CONTENT, "projects", p.id);
  const workFile = path.join(dir, "work.md");
  if (!fs.existsSync(workFile)) fs.writeFileSync(workFile, workTemplate(p));
  const brief = fs.readFileSync(path.join(dir, "brief.md"), "utf8");
  const work = fs.readFileSync(workFile, "utf8");

  // 수행 기록에 첨부한 이미지 복사
  const imgs = fs.readdirSync(dir).filter(f => /\.(png|jpe?g|gif|webp|svg)$/i.test(f));
  if (imgs.length) {
    fs.mkdirSync(path.join(SITE, "projects", p.id), { recursive: true });
    for (const f of imgs) fs.copyFileSync(path.join(dir, f), path.join(SITE, "projects", p.id, f));
  }

  out[p.id] = {
    ...p,
    brief: sections(brief).map(s => ({ id: s.id, title: s.title, html: render(s.md, p.id) })),
    work: {
      ...workInfo(work),
      // 진행 상태는 상단 정보로 보여주므로 본문에서는 뺀다. 비어 있는 섹션은 empty 표시.
      sections: sections(work).filter(s => s.title !== "진행 상태").map(s => {
        const body = s.md.replace(/<!--[\s\S]*?-->/g, "").trim();
        return { id: s.id, title: s.title, empty: !body, html: body ? render(body, p.id) : "" };
      }),
    },
  };
}

const aboutFile = path.join(CONTENT, "about.md");
const data = {
  profile, levels, builtAt: new Date().toISOString(),
  about: fs.existsSync(aboutFile) ? render(fs.readFileSync(aboutFile, "utf8"), "") : "",
  projects: out, order: projects.map(p => p.id),
};
fs.writeFileSync(path.join(SITE, "data.js"), "window.PORTFOLIO = " + JSON.stringify(data) + ";\n");
console.log(`site/data.js 생성: 프로젝트 ${projects.length}개`);
