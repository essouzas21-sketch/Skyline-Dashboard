-- Skyline Dashboard — movimentações compartilhadas entre as TVs (Receb. Dia de 1 em 1 minuto)
-- Rode UMA vez no Supabase: SQL Editor → New query → colar tudo → Run
--
-- Como funciona: a cada minuto UMA TV busca as movimentações no WMS (1 consulta) e grava aqui;
-- as outras TVs só leem as linhas novas. Assim o limite de 2 consultas/min do WMS não trava as telas.

create table if not exists public.skyline_movimentos (
  id bigint primary key,          -- id da movimentação no WMS
  data timestamptz,
  imei text,
  os text,
  usuario text,
  tipo text,
  origem text,
  destino text,
  destino_tipo text,
  inserido_em timestamptz not null default now()
);
create index if not exists skyline_movimentos_inserido on public.skyline_movimentos (inserido_em);
create index if not exists skyline_movimentos_data on public.skyline_movimentos (data);

create table if not exists public.skyline_sync (
  chave text primary key,
  at timestamptz not null default 'epoch'
);
insert into public.skyline_sync (chave, at) values ('mov', 'epoch') on conflict (chave) do nothing;

alter table public.skyline_movimentos enable row level security;
alter table public.skyline_sync enable row level security;

-- leitura: todas as telas do painel
drop policy if exists "mov_select" on public.skyline_movimentos;
create policy "mov_select" on public.skyline_movimentos for select to anon, authenticated using (true);
drop policy if exists "sync_select" on public.skyline_sync;
create policy "sync_select" on public.skyline_sync for select to anon, authenticated using (true);

-- gravação: telas logadas no painel
drop policy if exists "mov_insert" on public.skyline_movimentos;
create policy "mov_insert" on public.skyline_movimentos for insert to authenticated with check (true);
drop policy if exists "mov_update" on public.skyline_movimentos;
create policy "mov_update" on public.skyline_movimentos for update to authenticated using (true) with check (true);
drop policy if exists "sync_update" on public.skyline_sync;
create policy "sync_update" on public.skyline_sync for update to authenticated using (true) with check (true);

-- limpeza automática: as próprias telas apagam (1x por hora) movimentações com mais de 10 dias
drop policy if exists "mov_delete" on public.skyline_movimentos;
create policy "mov_delete" on public.skyline_movimentos for delete to authenticated using (data < now() - interval '10 days');
