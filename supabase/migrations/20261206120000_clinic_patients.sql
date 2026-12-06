create function public.get_clinic_patients()
returns table (id uuid, name text, phone text)
language sql
stable
security definer
set search_path = public
as $$
  select p.id, p.name, p.phone
  from public.profiles p
  where p.id in (
    select a.patient_id
    from public.appointments a
    join public.slots s on s.id = a.slot_id
    join public.doctors d on d.id = s.doctor_id
    where d.clinic_id = (
      select clinic_id from public.profiles
      where id = auth.uid() and role = 'staff'
    )
  );
$$;

revoke execute on function public.get_clinic_patients() from public;
grant execute on function public.get_clinic_patients() to authenticated;
