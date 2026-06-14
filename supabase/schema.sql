-- ============================================================
-- 혼술바 (Honssulbar) Supabase schema v1
-- Apply via Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================

-- 1. Bars
create table if not exists public.bars (
  id text primary key,
  name text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  phone text,
  hours text,
  description text,
  is_solo_friendly boolean default true,
  area text,
  base_male_count int default 0,
  base_female_count int default 0,
  is_open_now boolean default true,
  created_at timestamptz default now()
);

-- 2. Check-ins
create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  bar_id text references public.bars(id) on delete cascade,
  client_id text,
  gender text check (gender in ('male','female','other')),
  created_at timestamptz default now()
);
create index if not exists checkins_bar_recent_idx
  on public.checkins (bar_id, created_at desc);

-- 3. Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  bar_id text references public.bars(id) on delete cascade,
  client_id text,
  nickname text not null,
  content text not null,
  created_at timestamptz default now()
);
create index if not exists messages_bar_recent_idx
  on public.messages (bar_id, created_at desc);

-- 4. Points
create table if not exists public.points (
  id uuid primary key default gen_random_uuid(),
  client_id text not null,
  amount int not null,
  type text check (type in ('ad_watch','mission','used','review')),
  bar_id text,
  created_at timestamptz default now()
);
create index if not exists points_client_idx
  on public.points (client_id, created_at desc);

-- 5. Reviews
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  bar_id text references public.bars(id) on delete cascade,
  client_id text,
  nickname text not null,
  rating int check (rating between 1 and 5),
  solo_friendly boolean default false,
  content text,
  created_at timestamptz default now()
);
create index if not exists reviews_bar_recent_idx
  on public.reviews (bar_id, created_at desc);

-- 6. Coupons
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  bar_id text references public.bars(id) on delete cascade,
  title text not null,
  description text,
  point_cost int not null default 0,
  created_at timestamptz default now()
);

-- 7. My coupons (redemptions)
create table if not exists public.my_coupons (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid references public.coupons(id) on delete cascade,
  client_id text not null,
  bar_id text,
  redeem_code text not null,
  acquired_at timestamptz default now(),
  used_at timestamptz
);
create index if not exists my_coupons_client_idx
  on public.my_coupons (client_id, acquired_at desc);

-- ============================================================
-- Row Level Security (MVP: anonymous access permitted)
-- ============================================================

alter table public.bars enable row level security;
alter table public.checkins enable row level security;
alter table public.messages enable row level security;
alter table public.points enable row level security;
alter table public.reviews enable row level security;
alter table public.coupons enable row level security;
alter table public.my_coupons enable row level security;

create policy "public read bars" on public.bars for select using (true);
create policy "public read checkins" on public.checkins for select using (true);
create policy "public read messages" on public.messages for select using (true);
create policy "public read points" on public.points for select using (true);
create policy "public read reviews" on public.reviews for select using (true);
create policy "public read coupons" on public.coupons for select using (true);
create policy "public read my_coupons" on public.my_coupons for select using (true);

create policy "anon insert checkins" on public.checkins for insert with check (true);
create policy "anon insert messages" on public.messages for insert with check (true);
create policy "anon insert points" on public.points for insert with check (true);
create policy "anon insert reviews" on public.reviews for insert with check (true);
create policy "anon insert coupons" on public.coupons for insert with check (true);
create policy "anon insert my_coupons" on public.my_coupons for insert with check (true);

create policy "anon delete coupons" on public.coupons for delete using (true);
create policy "anon update my_coupons" on public.my_coupons for update using (true);

-- ============================================================
-- Realtime for chat / checkins
-- ============================================================

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.checkins;

-- ============================================================
-- Seed: 5 bars
-- ============================================================

insert into public.bars (id, name, address, lat, lng, phone, hours, description, is_solo_friendly, area, base_male_count, base_female_count, is_open_now)
values
  ('1', '혼술집 홍대점', '서울 마포구 와우산로 29길 12', 37.5526, 126.9226,
   '02-1234-5678', '매일 17:00 - 02:00',
   '1인 좌석 전용 바, 조용한 재즈가 흐르는 공간', true, '홍대', 8, 12, true),
  ('2', '조용한 와인바 강남', '서울 강남구 강남대로 102길 8', 37.4979, 127.0276,
   '02-2345-6789', '매일 18:00 - 01:00',
   '혼자 와도 부담 없는 1인 와인 세트 메뉴', true, '강남', 5, 7, true),
  ('3', '이태원 위스키 라운지', '서울 용산구 이태원로 27길 5', 37.5347, 126.9947,
   '02-3456-7890', '매일 19:00 - 03:00',
   '혼술 손님을 위한 바 좌석, 위스키 100여 종', true, '이태원', 15, 10, true),
  ('4', '홍대 사케 바', '서울 마포구 양화로 19길 7', 37.5563, 126.9238,
   '02-4567-8901', '매일 17:30 - 00:30',
   '1인 다찌석 위주, 일본식 안주와 사케 페어링', true, '홍대', 6, 9, false),
  ('5', '강남 크래프트 비어 펍', '서울 강남구 테헤란로 8길 21', 37.5006, 127.0364,
   '02-5678-9012', '매일 16:00 - 01:00',
   '혼자 와서 즐기기 좋은 바 테이블, 수제 맥주 20종', true, '강남', 11, 11, true)
on conflict (id) do nothing;
