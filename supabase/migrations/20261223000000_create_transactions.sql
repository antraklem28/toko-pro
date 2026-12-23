create table if not exists public.transactions (
  id text primary key,
  customer text not null,
  product text not null default '',
  total integer not null default 0,
  status text not null default 'Selesai',
  created_at timestamptz not null default now()
);

alter table public.transactions enable row level security;

create policy "Allow public read" on public.transactions
  for select using (true);

create policy "Allow public insert" on public.transactions
  for insert with check (true);

create policy "Allow public update" on public.transactions
  for update using (true) with check (true);

alter publication supabase_realtime add table public.transactions;
