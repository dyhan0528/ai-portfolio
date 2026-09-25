## 왜 이 프로젝트인가
일반 챗봇은 내가 쌓아 온 기록을 모르기 때문에 "요즘 내 기록 어때?"라고 물어도 뻔한 답만 한다. 내 시계열 데이터를 요약해 AI에게 미리 알려 주고, 그 내용을 바탕으로 대답하는 웹 서비스를 처음부터 배포까지 만들어 본다.

## 만들 것
- 내 데이터 요약을 반영해 답하는 AI 채팅 화면 (로딩 표시 포함)
- 날짜·값·메모 형태의 데이터를 추가·수정·삭제하는 관리 화면
- 대화를 저장하고 목록에서 골라 다시 여는 대화 기록 기능
- Render(백엔드)·Vercel(프론트엔드)에 배포된 서비스와 Swagger 문서, README

## 배우는 것
- 시계열 데이터를 요약 정보로 만들어 서비스에 활용하는 흐름
- FastAPI 프로젝트를 라우터·서비스 계층으로 나누는 기준
- Pydantic으로 요청 데이터를 검증하는 방법
- 클라우드 DB(Firestore)에 기록을 넣고 읽고 고치고 지우는 API 설계
- 데이터 요약을 시스템 프롬프트에 넣는 컨텍스트 주입 원리
- 배포 환경에서 CORS·환경변수·키 관리가 필요한 이유

## 진행 단계
1. **개발 환경 준비** — Python 3.10+ 가상환경과 필요한 계정·키를 마련한다.
   - 패키지: fastapi, uvicorn, firebase-admin, openai, python-dotenv
   - Firebase 서비스 계정 키, OpenAI API 키, Render·Vercel 계정
2. **데이터 고르고 요약 만들기** — 관심 있는 시계열 데이터를 100개 이상 준비한다 (예: 하루 공부 시간, 줄넘기 기록).
   - 기간, 개수, 평균·최대·최소, 최근 추세(증가/감소/유지)를 요약으로 계산
3. **FastAPI 뼈대와 Firestore 연결** — 앱 초기화, CORS 설정, 로컬 실행과 `/docs` 확인까지 마친다.
   - 컬렉션: `data`(분석 데이터), `conversations`(대화 기록)
   - 서비스 계정 키는 환경변수로만 읽기
4. **데이터 API** — CRUD 4개와 요약 1개를 만든다.
   - `POST /api/data`, `GET /api/data`, `PUT /api/data/{id}`, `DELETE /api/data/{id}`
   - `GET /api/data/summary` (프롬프트에 넣을 요약)
5. **대화 기록 API** — `POST`, `GET /api/conversations`, `DELETE /api/conversations/{id}`를 만든다.
   - 불러오기용으로 `GET /api/conversations/{id}`를 두거나, 목록 응답에 메시지 포함 여부를 명확히 정해 구현
6. **AI 채팅 API** — `POST /api/chat`에서 요약 조회 → 시스템 프롬프트에 삽입 → GPT 호출 → 대화 자동 저장 순으로 처리한다.
7. **백엔드 배포** — 코드를 GitHub에 올리고 Render Web Service로 배포해 `/docs`가 열리는지 확인한다.
   - 무료 티어의 첫 요청 지연(콜드스타트)에 대한 안내나 대응 준비
8. **프론트엔드 제작** — 프레임워크 없이 HTML/CSS/JavaScript로 화면을 만든다.
   - 채팅(입력·표시·로딩), 데이터 관리(추가·목록·수정/삭제 중 1개 이상), 대화 목록과 불러오기, 현재 요약 표시
9. **프론트 배포와 README** — Vercel에 배포하고 API 서버 주소는 환경변수로 설정한다.
   - README: 서비스 소개, 기술 스택, 배포 URL(프론트·API·Swagger), 로컬 실행법, 환경변수 목록
   - 스크린샷: 요약이 반영된 채팅, 데이터 관리 동작, 대화 불러오기

## 더 해보기 (선택)
- Function Calling으로 GPT가 요약 조회·대화 조회 같은 내부 API를 도구로 호출하게 하고, MCP Server 또는 GPT Actions 중 하나로 외부에서도 호출해 본다 (호출 흐름을 README에 정리)
- 통계 지표를 추가하고(`/api/data/statistics` 등), 화면에 추세 그래프 1개, CSV/JSON 다운로드, 다크 모드 토글 추가

## 사용 도구
- 백엔드: FastAPI, Pydantic, uvicorn
- DB: Firebase Firestore
- AI: OpenAI GPT API
- 프론트엔드: HTML, CSS, JavaScript
- 배포: Render(백엔드), Vercel(프론트엔드), GitHub

## 완료 기준
- [ ] 백엔드는 Render, 프론트엔드는 Vercel에 배포되어 외부에서 접속된다
- [ ] `OPENAI_API_KEY`, `FIREBASE_SERVICE_ACCOUNT_JSON`, `API_BASE_URL`, `ALLOWED_ORIGINS` 등 키와 주소가 환경변수로 관리되고 코드에 노출되지 않는다
- [ ] 입력 값 검증과 기본 예외 처리가 들어가 있다
- [ ] 채팅 답변에 저장된 데이터 요약이 실제로 반영된다
- [ ] 테스트 단계에서 `max_tokens`와 요청 횟수를 제한해 과금을 관리한다
