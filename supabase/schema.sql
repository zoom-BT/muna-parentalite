-- Muna : comptes parents, progression et historique des discussions
-- (cahier des charges §12.6 bis). À coller dans Supabase > SQL Editor > Run.
-- Principe : chaque parent ne voit QUE ses propres données (Row Level Security).

-- 1. Profil du parent (données minimales : aucun nom d'enfant)
create table if not exists public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  prenom text,                      -- prénom ou pseudonyme
  commune text,
  langue text not null default 'fr' check (langue in ('fr', 'en', 'pidgin')),
  sauvegarde_historique boolean not null default true,
  cree_le timestamptz not null default now()
);

-- 2. Progression (modules / leçons terminés), synchronisée entre appareils
create table if not exists public.progressions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  donnees jsonb not null default '{}'::jsonb,
  maj_le timestamptz not null default now()
);

-- 3. Conversations avec l'assistant (visibles par le parent seul)
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  titre text not null default 'Conversation',
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now()
);
create index if not exists conversations_user_idx on public.conversations (user_id, maj_le desc);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'muna')),
  texte text not null,
  sources jsonb not null default '[]'::jsonb,
  danger boolean not null default false,
  cree_le timestamptz not null default now()
);
create index if not exists messages_conv_idx on public.messages (conversation_id, id);

-- 4. Sécurité : accès limité au propriétaire, pour toutes les opérations
alter table public.profils enable row level security;
alter table public.progressions enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

drop policy if exists "profil: proprietaire" on public.profils;
create policy "profil: proprietaire" on public.profils
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "progression: proprietaire" on public.progressions;
create policy "progression: proprietaire" on public.progressions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "conversations: proprietaire" on public.conversations;
create policy "conversations: proprietaire" on public.conversations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "messages: proprietaire" on public.messages;
create policy "messages: proprietaire" on public.messages
  for all using (auth.uid() = user_id) with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

-- 5. Profil créé automatiquement à l'inscription
create or replace function public.creer_profil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profils (id, prenom, commune, langue)
  values (
    new.id,
    new.raw_user_meta_data ->> 'prenom',
    new.raw_user_meta_data ->> 'commune',
    coalesce(new.raw_user_meta_data ->> 'langue', 'fr')
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists a_l_inscription on auth.users;
create trigger a_l_inscription
  after insert on auth.users
  for each row execute function public.creer_profil();
