-- ADMIN_EMAIL o'rniga admin emailingizni kichik harflarda yozing (3 joyda)
create table public.zakovat_ballar (
  id bigint generated always as identity primary key,
  team text not null,
  season text not null check (season in ('kuzgi', 'qishki', 'bahorgi')),
  game_no integer not null check (game_no > 0),
  points integer not null,
  unique (team, season, game_no)
);

alter table public.zakovat_ballar enable row level security;
grant select on public.zakovat_ballar to anon, authenticated;
grant insert, update, delete on public.zakovat_ballar to authenticated;

create policy "ballar o'qish" on public.zakovat_ballar
  for select using (true);
create policy "ballar qo'shish" on public.zakovat_ballar
  for insert to authenticated
  with check (lower(auth.jwt() ->> 'email') = 'fayzullayevabdulla@gmail.com');
create policy "ballar tahrirlash" on public.zakovat_ballar
  for update to authenticated
  using (lower(auth.jwt() ->> 'email') = 'fayzullayevabdulla@gmail.com');
create policy "ballar o'chirish" on public.zakovat_ballar
  for delete to authenticated
  using (lower(auth.jwt() ->> 'email') = 'fayzullayevabdulla@gmail.com');




-- =========================================
-- ZAKOVAT DATABASE SECURITY
-- =========================================

-- RLS yoqilgan bo‘lishi kerak
ALTER TABLE public.zakovat_ballar
ENABLE ROW LEVEL SECURITY;

-- Eski siyosatlarni olib tashlash
DROP POLICY IF EXISTS "ballar o'qish"
ON public.zakovat_ballar;

DROP POLICY IF EXISTS "ballar qo'shish"
ON public.zakovat_ballar;

DROP POLICY IF EXISTS "ballar tahrirlash"
ON public.zakovat_ballar;

DROP POLICY IF EXISTS "ballar o'chirish"
ON public.zakovat_ballar;

-- Barcha foydalanuvchilar natijalarni ko‘ra oladi
CREATE POLICY "ballar o'qish"
ON public.zakovat_ballar
FOR SELECT
TO anon, authenticated
USING (true);

-- Faqat admin qo‘sha oladi
CREATE POLICY "ballar qo'shish"
ON public.zakovat_ballar
FOR INSERT
TO authenticated
WITH CHECK (
  lower(auth.jwt() ->> 'email')
  = 'fayzullayevabdulla@gmail.com'
);

-- Faqat admin tahrirlay oladi
CREATE POLICY "ballar tahrirlash"
ON public.zakovat_ballar
FOR UPDATE
TO authenticated
USING (
  lower(auth.jwt() ->> 'email')
  = 'fayzullayevabdulla@gmail.com'
)
WITH CHECK (
  lower(auth.jwt() ->> 'email')
  = 'fayzullayevabdulla@gmail.com'
);

-- Faqat admin o‘chira oladi
CREATE POLICY "ballar o'chirish"
ON public.zakovat_ballar
FOR DELETE
TO authenticated
USING (
  lower(auth.jwt() ->> 'email')
  = 'fayzullayevabdulla@gmail.com'
);

-- Ruxsatlar
GRANT SELECT
ON public.zakovat_ballar
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE
ON public.zakovat_ballar
TO authenticated;
