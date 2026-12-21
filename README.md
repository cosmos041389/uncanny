# Uncanny

나폴리탄 괴담 느낌의 기묘하고 기괴한 이미지 아카이브. 비상업용.
방문자는 보기만 할 수 있습니다 (업로드·댓글·회원 기능 없음).

## 구조

```
index.html          페이지
css/style.css       스타일 (검은 배경, 3열 정사각형 그리드, 호버 효과, 확대 보기)
js/main.js          갤러리 렌더링 + 확대 보기 (키보드 ←/→/Esc, 모바일 스와이프)
images/             이미지 파일을 여기에 넣습니다
data/gallery.json   이미지 목록과 출처
scripts/sync.mjs    images/ 폴더를 gallery.json에 반영
scripts/serve.mjs   로컬 미리보기 서버
```

## 이미지 올리기 (로컬에서만)

1. `npm run dev`로 미리보기 서버를 켭니다.
2. `images/` 폴더에 이미지 파일을 넣습니다 (jpg, png, webp, gif, avif).
   서버가 자동으로 `data/gallery.json`에 반영합니다. 브라우저를 새로고침하면 보입니다.
   (서버 없이 목록만 갱신하려면 `npm run sync`)
3. 외부 이미지라면 `data/gallery.json`에서 해당 항목의 `source`에 출처를 적습니다.

```json
{
  "file": "hallway.jpg",
  "source": "https://example.com/original-post",
  "sourceLabel": "example.com",
  "alt": "끝이 보이지 않는 복도",
  "added": "2026-12-21T10:00:00.000Z"
}
```

| 필드 | 설명 |
| --- | --- |
| `file` | `images/` 안의 파일명 |
| `source` | 출처. URL이면 링크로, 그 외 텍스트는 그대로 표시. 비워두면 표시 안 함 |
| `sourceLabel` | (선택) 링크에 보일 이름. 없으면 도메인 표시 |
| `alt` | (선택) 이미지 설명 |
| `added` | 정렬 기준 (최신순). 처음엔 파일 수정 시각으로 채워짐 |

이미지를 지우려면 `images/`에서 파일을 삭제하면 됩니다 (서버가 꺼져 있었다면 `npm run sync`).

## 미리보기

```
npm run dev
```

→ http://localhost:5173

`index.html`을 더블클릭해서 열면 이미지 목록을 불러오지 못합니다(브라우저 보안 정책). 꼭 위 명령으로 여세요.

## 배포

빌드 과정이 없는 정적 사이트라 폴더 그대로 GitHub Pages, Netlify, Cloudflare Pages 등에 올리면 됩니다.
`scripts/` 폴더는 배포되어도 방문자에게 아무 기능도 주지 않습니다.
