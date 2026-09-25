# dyhan · AI 학습 포트폴리오

한도윤(dyhan)이 AI를 배우며 만든 프로젝트를 기록하는 개인 사이트입니다.

## 사용법

| 할 일 | 방법 |
|---|---|
| 사이트 보기 | `site/index.html`을 브라우저로 열기 |
| 수행 기록 쓰기 | `content/projects/p01/work.md` 같은 파일 편집 → `npm run build` → 새로고침 |
| 단계 완료 표시 | work.md에서 `- [ ]`를 `- [x]`로 변경 |
| 상태 변경 | work.md의 `- 상태:` 뒤를 `계획 중` / `진행 중` / `완료`로 변경 |
| 결과물 링크 | work.md의 `- GitHub:`, `- 배포 링크:` 뒤에 주소 입력 (상단 버튼으로 표시됨) |
| 스크린샷 첨부 | 이미지를 `content/projects/p01/` 폴더에 넣고 work.md에 `![설명](파일명.png)` |
| 자기소개 | `content/about.md` 편집 |
| 이름·한 줄 소개·GitHub 주소 | `content/profile.json` 편집 |
| 프로젝트 제목·설명 수정 | `content/projects.json`, `content/projects/p01/brief.md` 편집 |

모든 수정 후에는 `npm run build`를 실행해야 사이트에 반영됩니다.

## 폴더 구조

- `content/`: 직접 편집하는 원본 (프로필, 소개, 프로젝트 개요, 수행 기록)
- `site/`: 완성된 웹사이트. 인터넷에 올릴 때는 이 폴더만 올립니다.
- `reference/`: 참고 자료 보관용. 공개하지 않습니다(.gitignore에 포함).
