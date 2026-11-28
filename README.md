# 소요호 마켓 (SOYOHO MARKET)

2026.12.4–12.6 소요호 크리스마스 마켓 판매·예약·기부 현황판.

- `/` — 기부 현황(달항아리). 누구나 볼 수 있어요.
- `/admin` — 판매·예약·현황·태그. 관리자 비밀번호로 들어가요.

## 구성
- Netlify (정적 화면 `public/`, 함수 `netlify/functions/api.mjs`)
- Netlify Blobs — 데이터 저장. 따로 만들 필요 없고, 첫 접속 때 초소요호 23종이 자동으로 들어가요.
- 환경변수 `ADMIN_PASSWORD` — 관리자 비밀번호

## Netlify 설정
1. app.netlify.com → GitHub로 로그인
2. Add new project → Import an existing project → GitHub → `soyoho-market`
3. Build 설정은 그대로(netlify.toml이 정해줌) → Deploy
4. Project configuration → Environment variables → Add → `ADMIN_PASSWORD` (Secret 체크)
5. Deploys → Trigger deploy → Deploy project
