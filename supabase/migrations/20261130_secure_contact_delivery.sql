-- Restore the existing public-read/owner-write boundaries before publishing the browser key.
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.experience enable row level security;
alter table public.site_settings enable row level security;
alter table public.messages enable row level security;

alter policy "Owner manages projects" on public.projects to authenticated
  using ((select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid)
  with check ((select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid);
alter policy "Owner manages skills" on public.skills to authenticated
  using ((select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid)
  with check ((select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid);
alter policy "Owner manages experience" on public.experience to authenticated
  using ((select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid)
  with check ((select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid);
alter policy "Owner manages profile settings" on public.site_settings to authenticated
  using ((select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid)
  with check ((select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid);
alter policy "Owner manages messages" on public.messages to authenticated
  using ((select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid)
  with check ((select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid);

alter policy "Anyone can send a message" on public.messages to anon, authenticated
  with check (
    char_length(btrim(name)) between 1 and 150
    and char_length(email) between 3 and 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    and char_length(btrim(message)) between 1 and 5000
    and is_read is false
  );

revoke insert, update, delete, truncate, references, trigger on public.projects, public.skills, public.experience, public.site_settings from anon;
revoke truncate, references, trigger on public.projects, public.skills, public.experience, public.site_settings, public.messages from authenticated;
revoke all on public.messages from anon;
revoke insert on public.messages from authenticated;
grant insert (name, email, message) on public.messages to anon, authenticated;
grant usage on sequence public.messages_id_seq to anon, authenticated;
