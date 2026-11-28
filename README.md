# 소요호 마켓 (SOYOHO MARKET)

2026.12.4–12.6 소요호 크리스마스 마켓 판매·예약·기부 현황판.

- `/` — 기부 현황(달항아리). 누구나 볼 수 있어요.
- `/admin` — 판매·예약·현황·태그. 관리자 비밀번호로 들어가요.

## 구성
- Cloudflare Pages (정적 화면: `public/`)
- Pages Functions (`functions/api/[[path]].js`)
- D1 데이터베이스 (바인딩 이름 `DB`) — 표는 첫 접속 때 자동으로 만들어지고 초소요호 상품 23종이 들어가요.
- 환경변수 `ADMIN_PASSWORD` (비밀) — 관리자 비밀번호

## Cloudflare 설정
1. Workers & Pages → Create → Pages → 이 저장소 연결
   - Build command: 비움 / Build output directory: `public`
2. Storage & Databases → D1 → Create → 이름 `soyoho-market`
3. Pages 프로젝트 → Settings → Bindings → Add → D1 database → 변수 이름 `DB`, 데이터베이스 `soyoho-market`
4. Settings → Variables and Secrets → Add → `ADMIN_PASSWORD` (Type: Secret)
5. Deployments → 최근 배포 → Retry deployment (설정 반영)
