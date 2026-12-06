create policy "read doctor images" on storage.objects for select to authenticated
using (bucket_id = 'doctor-images');
