-- Doctors & slots (clinics, doctors, slots)

create table public.clinics (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  address     text not null,
  phone       text,
  created_at  timestamptz not null default now()
);

create table public.doctors (
  id                   uuid primary key default gen_random_uuid(),
  clinic_id            uuid not null unique references public.clinics (id) on delete cascade, -- one doctor per clinic
  name                 text not null,
  specialty            text not null,
  bio                  text not null default '',
  photo_url            text,
  consultation_fee     numeric(10, 2) not null check (consultation_fee >= 0),
  years_of_experience  integer not null default 0 check (years_of_experience >= 0),
  rating               numeric(2, 1) check (rating between 0 and 5),
  created_at           timestamptz not null default now()
);

create table public.slots (
  id          text primary key, -- "<doctorId>_<date>_<startTime>", built by slot.repo
  doctor_id   uuid not null references public.doctors (id) on delete cascade,
  date        date not null,
  start_time  time not null,
  end_time    time not null,
  status      text not null default 'available' check (status in ('available', 'booked', 'blocked')),
  unique (doctor_id, date, start_time),
  check (end_time > start_time)
);

create index slots_doctor_date_idx on public.slots (doctor_id, date);

alter table public.clinics enable row level security;
alter table public.doctors enable row level security;
alter table public.slots   enable row level security;

grant select, insert, update, delete on public.clinics, public.doctors, public.slots to authenticated;