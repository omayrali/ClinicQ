create function public.book_appointment(p_slot_id uuid)
returns public.appointments
language plpgsql
as $$
declare
  v_appointment public.appointments;
begin
  insert into public.appointments (patient_id, slot_id, status)
  values (auth.uid(), p_slot_id, 'upcoming')
  returning * into v_appointment;

  update public.slots set status = 'booked' where id = p_slot_id;

  return v_appointment;
exception
  when unique_violation or insufficient_privilege then
    raise exception 'slot_taken';
end;
$$;

create function public.cancel_appointment(p_appointment_id uuid)
returns void
language plpgsql
as $$
declare
  v_slot_id uuid;
begin
  select slot_id into v_slot_id
  from public.appointments
  where id = p_appointment_id and status = 'upcoming';

  if not found then
    raise exception 'appointment_not_upcoming';
  end if;

  update public.slots set status = 'available' where id = v_slot_id;

  if not found then
    raise exception 'update_failed';
  end if;

  update public.appointments set status = 'cancelled' where id = p_appointment_id;

  if not found then
    raise exception 'update_failed';
  end if;
end;
$$;

create function public.reschedule_appointment(
  p_appointment_id uuid,
  p_new_slot_id uuid
)
returns void
language plpgsql
as $$
declare
  v_slot_id uuid;
begin
  select slot_id into v_slot_id
  from public.appointments
  where id = p_appointment_id and status = 'upcoming';

  if not found then
    raise exception 'appointment_not_upcoming';
  end if;

  update public.slots set status = 'available' where id = v_slot_id;

  if not found then
    raise exception 'update_failed';
  end if;

  update public.appointments set slot_id = p_new_slot_id where id = p_appointment_id;

  if not found then
    raise exception 'update_failed';
  end if;

  update public.slots set status = 'booked' where id = p_new_slot_id and status = 'available';

  if not found then
    raise exception 'slot_taken';
  end if;
exception
  when unique_violation or insufficient_privilege then
    raise exception 'slot_taken';
end;
$$;
