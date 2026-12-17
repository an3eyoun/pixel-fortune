-- 도트 점집: 운세 뽑기 기록 (개인정보 없이 점수/별자리만 저장)
create table if not exists public.fortune_draws (
  id           bigint generated always as identity primary key,
  fortune_date date        not null default ((now() at time zone 'Asia/Seoul')::date),
  score        smallint    not null check (score between 1 and 5),
  sign         text        check (sign is null or char_length(sign) <= 10),
  created_at   timestamptz not null default now()
);

alter table public.fortune_draws enable row level security;

-- 누구나(anon) 기록 추가만 가능. 조회/수정/삭제는 불가.
drop policy if exists "anon can insert draws" on public.fortune_draws;
create policy "anon can insert draws"
  on public.fortune_draws for insert to anon
  with check (score between 1 and 5);

-- 오늘의 집계만 함수로 공개
create or replace function public.today_stats()
returns table (total bigint, avg_score numeric)
language sql stable security definer set search_path = public
as $$
  select count(*)::bigint, round(avg(score), 1)
  from public.fortune_draws
  where fortune_date = (now() at time zone 'Asia/Seoul')::date;
$$;

revoke all on function public.today_stats() from public;
grant execute on function public.today_stats() to anon;
