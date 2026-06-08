-- Rode no SQL Editor do Supabase se insert/select de despesas falhar.

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete
  on table public.expenses
  to authenticated;

alter table public.expenses enable row level security;

drop policy if exists "Usuário lê próprias despesas" on public.expenses;
drop policy if exists "Usuário insere próprias despesas" on public.expenses;
drop policy if exists "Usuário atualiza próprias despesas" on public.expenses;
drop policy if exists "Usuário apaga próprias despesas" on public.expenses;

create policy "Usuário lê próprias despesas"
  on public.expenses for select
  using (auth.uid() = user_id);

create policy "Usuário insere próprias despesas"
  on public.expenses for insert
  with check (auth.uid() = user_id);

create policy "Usuário atualiza próprias despesas"
  on public.expenses for update
  using (auth.uid() = user_id);

create policy "Usuário apaga próprias despesas"
  on public.expenses for delete
  using (auth.uid() = user_id);

-- Se a tabela tiver category_id obrigatório, remova ou torne opcional:
alter table public.expenses
  drop column if exists category_id;
