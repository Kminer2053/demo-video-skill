<div align="center">

# 🎬 demo-video-skill

**녹화 앱도, 편집기도 없이 — 로컬 웹앱의 기능 시연 영상을 자동으로 만든다.**

실제로 돌아가는 앱을 **Playwright** 헤드리스로 조작·녹화하고, 하단 자막바·기능 라벨·부드러운 가짜 커서·줌을 **코드로 프레임에 구워** 넣은 뒤, LLM·로딩 대기 구간을 **ffmpeg**로 배속 압축해 완성된 `.mp4`를 뽑아내는 이식 가능한 에이전트 스킬.

**Claude Code · Cursor · Windsurf · GitHub Copilot · Codex · Gemini CLI · Aider** 등 어떤 에이전트에서도 동작한다.

<sub><a href="README.md">English</a> · 한국어</sub>

<br>

![이 스킬로 만든 샘플 데모](assets/demo.gif)

<sub>☝️ 이 클립은 스킬이 직접 만들었다 — 실제로 돌아가는 웹앱을 조작하며 자막바·기능 라벨·가짜 커서·줌을 코드로 굽고, "AI 분석중" 대기를 자동 압축했다. &nbsp;·&nbsp; [▶ 고화질 MP4](assets/demo.mp4)</sub>

</div>

---

## 왜 만들었나

제품 데모를 손으로 찍는 건 고역이다. Cap·OBS로 화면을 녹화하고, 마우스를 어색하게 움직이고, LLM 스피너를 30초 멍하니 보다가, 편집기에서 잘라 붙이고 — 자막 하나 틀리면 처음부터 다시 찍는다.

이 스킬은 그 전 과정을 코딩 에이전트가 **전부 코드로** 처리하게 만든다. 그래서 *반복 가능*하고 *리뷰 가능*하다:

- 🎥 **녹화 앱 없음.** Playwright가 실제 앱을 1920×1080 헤드리스로 녹화한다.
- ✍️ **오버레이를 코드로 굽는다.** 자막바·기능 라벨·가짜 커서·줌을 DOM/CSS로 주입 — 버전 관리하고, 수정하고, 공짜로 재렌더한다.
- ⚡ **Dead-air 자동 압축.** LLM·로딩 대기를 (추측이 아니라) 감지해 ffmpeg로 6~9배속 압축한다. 28초 대기가 3초가 된다.
- 🔁 **초 단위 수정.** "2초경 글자 겹침" → 한 줄 고치고 그 씬만 재렌더. 타임라인 스크러빙 없음.
- 🤖 **에이전트 무관.** 공용 플레이북·스크립트 하나에, 주요 코딩 에이전트별 얇은 진입 파일만 얹었다.

> 실제 제품 기능시연(씬 0~9 + 약 6.5분 합본)에서 확정·검증된 파이프라인 — 원 사용자가 릴리스용으로 승인한 것과 동일.

---

## 동작 원리

돌아가는 앱이 들어가면 완성된 `.mp4`가 나온다 — 중간에 녹화기는 없다.

![동작 원리](assets/pipeline.svg)

---

## 결과물은 어떻게 생겼나

모든 프레임은 스크립트가 합성한다 — 아래가 실제로 구워지는 요소들이다:

![구워진 프레임의 구조](assets/frame-anatomy.svg)

동작을 만드는 3가지 아이디어:

1. **오버레이는 `<body>`가 아니라 `<html>` 직속에 둔다.** 줌은 `body`에 `transform`을 걸므로, `<html>` 자식인 자막·커서는 줌의 영향을 받지 않고 또렷하게 유지된다.
2. **CSS transition을 건 가짜 SVG 커서**로 마우스를 연출한다 — 헤드리스에선 실제 커서가 안 보이고, transition이 곧 Cap 같은 녹화기의 커서 스무딩 역할을 한다.
3. **LLM·로딩 대기는 `waitForFunction`으로 감지**하고 경과 `waitMs`를 기록해, ffmpeg가 정확히 그 구간만 압축한다.

![Dead-air 압축 트릭](assets/speedup.svg)

---

## 빠른 시작

**사전 요건:** Node.js 18+, `PATH`에 `ffmpeg`, 그리고 Chromium 계열 브라우저(Chrome/Chromium/Edge — 자동 탐지).

```bash
# 1. 스킬을 프로젝트에 넣은 뒤(아래 에이전트별 설치 참고):
mkdir -p /tmp/demoscratch && cd /tmp/demoscratch
npm i playwright-core
# Chrome은 macOS/Linux/Windows에서 자동 탐지된다. 필요하면 지정:
#   export CHROME_PATH="/path/to/chrome"
# 시스템 Chrome이 없으면 Playwright 내장 빌드로 대체:
#   npx playwright install chromium

# 2. 앱을 띄워 둔다 (스킬은 사용자가 띄운 서버를 절대 죽이지 않는다)
#    예: npm run dev  ->  http://localhost:3000

# 3. 에이전트에게 평범한 말로 요청:
#    "지식검색 기능 데모 영상 만들어줘."
```

그러면 에이전트가 워크플로를 따른다: **대본 → 사용자 승인 → PoC 씬 1편 → 승인 → 전 씬 캡처 → 몽타주 검증 → 최종 합본.** 사용자는 검토하고 초 단위 피드백만 주면 된다.

씬 캡처를 직접 실행할 수도 있다:

```bash
SCR=/tmp/demoscratch APP=http://localhost:3000 LABEL="1. 내 기능" node cap_scene.js
# -> {"waitMs":12300,"webm":"/tmp/demoscratch/clips_raw/....webm"}

source scripts/postprocess.sh
speedup clips_raw/scene.webm clips/1_feature.mp4 12.3 40.1 9   # 대기 구간 압축
montage clips/1_feature.mp4 check.png                          # 3×3 눈검증 (생략 금지)
```

---

## 에이전트별 설치

스킬은 공용 코어(`scripts/`, `references/playbook.md`) 하나에 에이전트별 얇은 진입 파일을 얹은 구조다. 폴더 전체를 프로젝트에 넣으면(또는 클론하면) 에이전트가 자기 파일을 알아서 읽는다.

![하나의 스킬, 모든 코딩 에이전트](assets/agents.svg)

| 에이전트 | 읽는 진입 파일 | 위치 |
|---|---|---|
| **Claude Code** | `SKILL.md` | `~/.claude/skills/demo-video/` (또는 프로젝트의 `.claude/skills/demo-video/`) |
| **Cursor** | `.cursor/rules/demo-video.mdc` | 프로젝트 루트 |
| **Windsurf** | `.windsurfrules` | 프로젝트 루트 |
| **GitHub Copilot** | `.github/copilot-instructions.md` | 프로젝트 루트 |
| **Codex · Gemini CLI · Aider · Jules · Amp** | `AGENTS.md` | 프로젝트 루트 |
| **그 외 에이전트** | 룰 파일이 `references/playbook.md`를 가리키게 | — |

원라이너 설치 스크립트가 알맞은 파일을 복사해 준다:

```bash
# 리포 루트에서
./install.sh claude   /path/to/your/project     # 또는: cursor | windsurf | copilot | agents | all
```

모든 진입 파일이 동일한 `scripts/`와 `references/playbook.md`를 가리키므로, 단일 진실 원천이 유지된다 — 에이전트 간 내용 어긋남이 없다.

---

## 워크플로 (순서 고정 — 각 단계에 이유가 있다)

| # | 단계 | 이유 |
|---|------|------|
| 1 | **대본 먼저, 촬영은 승인 후** | 씬별 표 `[진입 · 동작 · 입력 · 줌 · 배속구간 · 자막 · 라벨]`가 재촬영 루프를 막는다. |
| 2 | **환경 확인** | `curl`로 대상 서버 생존 확인; **사용자가 띄운 서버는 절대 죽이지 않는다.** `playwright-core` 설치 + `ffmpeg` 확인. |
| 3 | **PoC 씬 1편 → 승인** | 열 개 만들기 전에 한 씬으로 톤(자막 스타일·커서 속도·줌 배율)을 맞춘다. |
| 4 | **씬 캡처** | `cap_scene.template.js` 복사, `SEQUENCE` 블록만 교체. 씬 3개 이상 → 씬 번호 받는 `gen.js` 하나로. |
| 5 | **후처리 + 몽타주 검증** | 대기 구간 배속 → mp4 → **3×3 몽타주 눈검증** (자막 겹침·줌 어긋남은 지표에 안 잡힌다). |
| 6 | **합본 + 실물 재생** | `-c copy`로 결합, 스팟 프레임 확인, 사용자 *실물 재생*으로 확정. 그게 완료 조건이다. |

상세 — 함정 전집, 오버레이 파라미터, 표준 씬 시퀀스, 대본 양식, 크로스플랫폼 노트 — 는 **[`references/playbook.md`](references/playbook.md)**에 있다.

---

## 절대 어기면 안 되는 함정 (전부 실전에서 겪음)

- **`await ctx.close()`를 `browser.close()`보다 먼저** — 아니면 `.webm`이 flush되지 않아 빈 파일이 나온다.
- **`goto`에 `waitUntil:'networkidle'`** — 아니면 초기 로딩 렌더부터 찍힌다.
- **LLM 대기에 고정 `sleep` 금지** — 응답 시간이 매번 다르다; `waitForFunction`으로 결과를 감지하고 `waitMs`를 기록.
- **오버레이는 `<html>` 자식이어야 한다** — `<body>` 아래면 줌에 같이 확대된다.
- **대기 구간 배속은 필수** — 배속 없는 LLM 대기 30초가 곧 시청자가 떠나는 시간이다.
- **완성 판정은 3중** — 몽타주 눈검증 + 스팟 프레임 + 사용자 실물 재생. 자동 지표는 보조.

---

## 리포 구성

```
demo-video-skill/
├── SKILL.md                          # Claude Code 진입 (한/영 병기 트리거)
├── AGENTS.md                         # Codex / Gemini CLI / Aider / Jules 진입
├── .cursor/rules/demo-video.mdc      # Cursor 진입
├── .windsurfrules                    # Windsurf 진입
├── .github/copilot-instructions.md   # GitHub Copilot 진입
├── references/
│   └── playbook.md                   # 상세 — 단일 진실 원천
├── scripts/
│   ├── cap_scene.template.js         # 씬 캡처 골격 (크로스플랫폼 Chrome)
│   └── postprocess.sh                # ffmpeg 레시피: speedup · montage · concat · spotcheck
├── examples/ask-docs/                # assets/demo.gif를 만든 실행 가능한 예제
│   ├── app.html                      #   자체 완결형 데모 앱 (LLM 대기 시뮬레이션)
│   └── capture.js                    #   특장점 시연 캡처 씬
├── assets/                           # 다이어그램 + 샘플 demo.gif / demo.mp4
└── install.sh                        # 알맞은 진입 파일을 프로젝트에 복사
```

---

## FAQ

**내 화면을 녹화하나?** 아니다. Playwright가 헤드리스 브라우저를 조작해 *그것만* 녹화한다 — 데스크톱, 다른 창, 실제 커서는 나오지 않는다.

**내 dev 서버를 건드리나?** 아니다. `curl`로 생존만 확인하고, 사용자가 띄운 서버는 절대 죽이지 않도록 명시돼 있다.

**Chrome이 없다면?** `npx playwright install chromium`을 실행하면 Playwright 내장 빌드를 쓴다. 특정 브라우저를 강제하려면 `CHROME_PATH`를 지정.

**Windows는?** 캡처 스크립트는 크로스플랫폼이다. `postprocess.sh`는 WSL·Git Bash에서 실행(ffmpeg 필터 문자열은 동일)하거나 PowerShell로 포팅.

**자막에 한글/이모지가 필요하다.** 폰트 렌더링을 위해 실제 Chrome(자동 우선)을 쓴다. 최소 리눅스 컨테이너면 `fonts-noto-cjk` 설치.

**모션그래픽 티저용인가?** 아니다 — 이건 *실제 화면 조작* 데모용이다. 애니메이션/모션그래픽 인트로는 다른 도구를 써라.

---

## 크레딧 & 라이선스

실제 AI 제품 기능시연 제작 과정에서 정제됨. 기여 환영 — 이슈나 PR을 열어 달라.

[MIT License](LICENSE)로 배포.
