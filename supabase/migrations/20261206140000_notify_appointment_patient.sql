create function public.notify_appointment_patient(
  p_appointment_id uuid,
  p_type text,
  p_title text,
  p_message text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into notifications (user_id, appointment_id, type, title, message)
  select a.patient_id, a.id, p_type, p_title, p_message
  from appointments a
  join slots s on s.id = a.slot_id
  join doctors d on d.id = s.doctor_id
  join profiles staff on staff.clinic_id = d.clinic_id
  where a.id = p_appointment_id
    and staff.id = auth.uid()
    and staff.role = 'staff';

  if not found then
    raise exception 'not_allowed';
  end if;
end;
$$;

revoke execute on function public.notify_appointment_patient(uuid, text, text, text) from public;
grant execute on function public.notify_appointment_patient(uuid, text, text, text) to authenticated;
