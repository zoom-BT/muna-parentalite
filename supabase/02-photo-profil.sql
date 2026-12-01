-- Muna : photo de profil du parent (privée). À exécuter APRÈS schema.sql,
-- dans Supabase > SQL Editor > Run.
-- La photo est stockée dans <id du parent>/avatar.webp ; seul le parent y a accès.

alter table public.profils add column if not exists photo_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 524288, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars: lecture proprietaire" on storage.objects;
create policy "avatars: lecture proprietaire" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars: ajout proprietaire" on storage.objects;
create policy "avatars: ajout proprietaire" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars: remplacement proprietaire" on storage.objects;
create policy "avatars: remplacement proprietaire" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars: suppression proprietaire" on storage.objects;
create policy "avatars: suppression proprietaire" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
