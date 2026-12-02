create policy "staff upload own doctor image" on storage.objects for insert to authenticated
with check (bucket_id = 'doctor-images' and (storage.foldername(name))[1] in (select d.id::text from doctors d join profiles p on p.clinic_id = d.clinic_id where p.id = auth.uid() and p.role = 'staff'));

create policy "staff replace own doctor image" on storage.objects for update to authenticated
using (bucket_id = 'doctor-images' and (storage.foldername(name))[1] in (select d.id::text from doctors d join profiles p on p.clinic_id = d.clinic_id where p.id = auth.uid() and p.role = 'staff'));

create policy "staff delete own doctor image" on storage.objects for delete to authenticated
using (bucket_id = 'doctor-images' and (storage.foldername(name))[1] in (select d.id::text from doctors d join profiles p on p.clinic_id = d.clinic_id where p.id = auth.uid() and p.role = 'staff'));