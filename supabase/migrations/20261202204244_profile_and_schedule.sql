-- Users & schedules (profiles, doctor_schedules, new-user trigger)
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text not null default '',
  email       text not null,
  phone       text not null default '',
  role        text not null default 'patient' check (role in ('patient', 'staff')),
  clinic_id   uuid references public.clinics (id) on delete set null,
  created_at  timestamptz not null default now(),
    -- staff must belong to a clinic, patients must not
  check ((role = 'staff' and clinic_id is not null) or (role = 'patient' and clinic_id is null))
);

create table public.doctor_schedules (
  doctor_id     uuid primary key references public.doctors (id) on delete cascade,
  slot_minutes  integer not null default 30 check (slot_minutes between 5 and 240),
    -- working_days: [{ "dayOfWeek": 0-6, "startTime": "09:00", "endTime": "12:00" }]
  working_days  jsonb not null default '[]'::jsonb check (jsonb_typeof(working_days) = 'array'),
  updated_at    timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles         enable row level security;
alter table public.doctor_schedules enable row level security;

grant select, insert, update, delete on public.profiles, public.doctor_schedules to authenticated;