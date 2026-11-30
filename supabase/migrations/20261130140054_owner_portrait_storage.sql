insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-assets', 'portfolio-assets', true, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Portfolio owner reads portrait objects"
on storage.objects for select to authenticated
using (
  bucket_id = 'portfolio-assets'
  and (storage.foldername(name))[1] = 'profile'
  and (select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid
);
create policy "Portfolio owner uploads portrait objects"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'portfolio-assets'
  and (storage.foldername(name))[1] = 'profile'
  and (select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid
);
create policy "Portfolio owner updates portrait objects"
on storage.objects for update to authenticated
using (
  bucket_id = 'portfolio-assets'
  and (storage.foldername(name))[1] = 'profile'
  and (select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid
)
with check (
  bucket_id = 'portfolio-assets'
  and (storage.foldername(name))[1] = 'profile'
  and (select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid
);
create policy "Portfolio owner removes portrait objects"
on storage.objects for delete to authenticated
using (
  bucket_id = 'portfolio-assets'
  and (storage.foldername(name))[1] = 'profile'
  and (select auth.uid()) = '2ceb42f1-3bfc-4051-99de-70e26f5ebe1f'::uuid
);
