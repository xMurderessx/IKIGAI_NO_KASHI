-- Migración ADITIVA para IKIGAI NO KASHI. Revisar el proyecto y sus políticas antes de ejecutar.
-- No se ejecuta desde el navegador ni durante el despliegue de GitHub Pages.
begin;
create table if not exists public.profiles(id uuid primary key references auth.users(id) on delete cascade,name text not null default '',phone text,address text);
alter table public.profiles
 add column if not exists username text,
 add column if not exists display_name text not null default '',
 add column if not exists avatar_url text not null default 'preset:ink',
 add column if not exists banner_url text not null default 'preset:manga',
 add column if not exists bio text not null default '',
 add column if not exists favorite_genres text[] not null default '{}',
 add column if not exists profile_theme text not null default 'manga',
 add column if not exists accent_color text not null default '#780606',
 add column if not exists avatar_frame text not null default 'none',
 add column if not exists created_at timestamptz not null default now(),
 add column if not exists updated_at timestamptz not null default now();
-- Copia el nombre legado solo al nuevo campo vacío; no modifica el nombre original.
update public.profiles set display_name=left(name,80) where display_name='' and name<>'';
create unique index if not exists profiles_username_lower_unique on public.profiles(lower(username)) where username is not null;
do $$begin
 if not exists(select 1 from pg_constraint where conname='ikigai_profile_values' and conrelid='public.profiles'::regclass) then
  alter table public.profiles add constraint ikigai_profile_values check(
   (username is null or username ~ '^[a-z0-9_]{3,24}$') and char_length(display_name)<=80 and char_length(bio)<=280 and cardinality(favorite_genres)<=8
   and profile_theme in ('sakura','manga','tokio','kawaii','gotico','minimalista')
   and avatar_frame in ('none','ink','sakura','torii') and accent_color ~ '^#[a-fA-F0-9]{6}$'
   and (avatar_url ~ '^preset:(ink|cat|mochi|torii)$' or avatar_url like id::text||'/avatar/%')
   and (banner_url ~ '^preset:(sakura|manga|tokio|kawaii|gotico|minimalista)$' or banner_url like id::text||'/banner/%'));
 end if;
end$$;
alter table public.profiles enable row level security;
-- La guarda RESTRICTIVA protege también si existieran políticas permisivas anteriores.
do $$begin
 if not exists(select 1 from pg_policies where schemaname='public' and tablename='profiles' and policyname='ikigai_profile_guard') then
  create policy ikigai_profile_guard on public.profiles as restrictive for all to authenticated using((select auth.uid())=id) with check((select auth.uid())=id);
  create policy ikigai_profile_read on public.profiles for select to authenticated using((select auth.uid())=id);
  create policy ikigai_profile_insert on public.profiles for insert to authenticated with check((select auth.uid())=id);
  create policy ikigai_profile_update on public.profiles for update to authenticated using((select auth.uid())=id) with check((select auth.uid())=id);
  create policy ikigai_profile_anonymous_guard on public.profiles as restrictive for all to anon using(false) with check(false);
 end if;
end$$;
revoke all on public.profiles from anon;
revoke delete on public.profiles from authenticated;
grant select,insert,update on public.profiles to authenticated;
-- Solo devuelve disponibilidad, nunca perfiles, correos ni otros datos personales.
create or replace function public.ikigai_username_available(p_username text) returns boolean language sql stable security definer set search_path='' as $$select p_username ~ '^[a-z0-9_]{3,24}$' and not exists(select 1 from public.profiles where lower(username)=p_username)$$;
revoke all on function public.ikigai_username_available(text) from public,anon,authenticated;
grant execute on function public.ikigai_username_available(text) to anon,authenticated;
create or replace function public.ikigai_profile_timestamps() returns trigger language plpgsql set search_path='' as $$begin new.created_at=old.created_at;new.updated_at=now();return new;end$$;
do $$begin if not exists(select 1 from pg_trigger where tgname='ikigai_profile_timestamps' and tgrelid='public.profiles'::regclass) then create trigger ikigai_profile_timestamps before update on public.profiles for each row execute function public.ikigai_profile_timestamps();end if;end$$;
create or replace function public.ikigai_new_profile() returns trigger language plpgsql security definer set search_path='' as $$begin
 insert into public.profiles(id,name,display_name,username) values(new.id,left(coalesce(new.raw_user_meta_data->>'name',''),80),left(coalesce(new.raw_user_meta_data->>'display_name',new.raw_user_meta_data->>'name',''),80),case when new.raw_user_meta_data->>'username' ~ '^[a-z0-9_]{3,24}$' then new.raw_user_meta_data->>'username' else null end) on conflict(id) do nothing;return new;
end$$;
revoke all on function public.ikigai_new_profile() from public,anon,authenticated;
do $$begin if not exists(select 1 from pg_trigger where tgname='ikigai_new_profile' and tgrelid='auth.users'::regclass) then create trigger ikigai_new_profile after insert on auth.users for each row execute function public.ikigai_new_profile();end if;end$$;
-- Solo inserta perfiles ausentes. Nunca sobrescribe las personalizaciones existentes.
insert into public.profiles(id,name,display_name) select id,left(coalesce(raw_user_meta_data->>'name',''),80),left(coalesce(raw_user_meta_data->>'display_name',raw_user_meta_data->>'name',''),80) from auth.users on conflict(id) do nothing;
create table if not exists public.favorites(user_id uuid not null references auth.users(id) on delete cascade,catalog_index smallint not null check(catalog_index between 0 and 28),created_at timestamptz not null default now(),primary key(user_id,catalog_index));
alter table public.favorites enable row level security;
do $$begin if not exists(select 1 from pg_policies where schemaname='public' and tablename='favorites' and policyname='ikigai_favorites_guard') then
 create policy ikigai_favorites_guard on public.favorites as restrictive for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
 create policy ikigai_favorites_own on public.favorites for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
 create policy ikigai_favorites_anonymous_guard on public.favorites as restrictive for all to anon using(false) with check(false);
end if;end$$;
revoke all on public.favorites from anon;grant select,insert,update,delete on public.favorites to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('ikigai-profile-media','ikigai-profile-media',false,2097152,array['image/webp']) on conflict(id) do nothing;
-- Archivos privados por usuario. Otras aplicaciones/buckets conservan sus permisos.
do $$begin if not exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='ikigai_media_guard') then
 create policy ikigai_media_guard on storage.objects as restrictive for all to authenticated
 using(bucket_id<>'ikigai-profile-media' or (storage.foldername(name))[1]=(select auth.uid())::text)
 with check(bucket_id<>'ikigai-profile-media' or (storage.foldername(name))[1]=(select auth.uid())::text);
 create policy ikigai_media_read on storage.objects for select to authenticated using(bucket_id='ikigai-profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
 create policy ikigai_media_insert on storage.objects for insert to authenticated with check(bucket_id='ikigai-profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text and (storage.foldername(name))[2] in ('avatar','banner'));
 create policy ikigai_media_update on storage.objects for update to authenticated using(bucket_id='ikigai-profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text) with check(bucket_id='ikigai-profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
 create policy ikigai_media_delete on storage.objects for delete to authenticated using(bucket_id='ikigai-profile-media' and (storage.foldername(name))[1]=(select auth.uid())::text);
 create policy ikigai_media_anonymous_guard on storage.objects as restrictive for all to anon using(bucket_id<>'ikigai-profile-media') with check(bucket_id<>'ikigai-profile-media');
end if;end$$;
commit;
