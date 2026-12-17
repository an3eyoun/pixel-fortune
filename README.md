# 도트 점집 · 오늘의 운세

수정구슬을 눌러 오늘의 운세를 보는 도트 그래픽 미니 게임. 빌드 없는 정적 사이트(HTML/CSS/JS)입니다.

- 하루 한 번, 같은 날엔 같은 결과 (날짜+별명+생일 기반 시드)
- 선택 사항: Supabase에 점수/별자리만 익명 기록하고 "오늘 N명이 다녀갔어요" 통계 표시

## 실행
```bash
python3 -m http.server 8000   # http://localhost:8000  (?reset 으로 오늘 기록 초기화)
```

## Supabase
1. `supabase/migrations/*.sql` 적용 (`supabase db push` 또는 SQL Editor에 붙여넣기)
2. `config.js` 에 Project URL / anon key 입력 (anon key는 공개용, 보안은 RLS가 담당)

## Vercel
프레임워크 "Other", 빌드 명령 없음, 출력 디렉터리 `.` 로 배포.
