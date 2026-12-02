create table clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  phone text
);

create table doctors (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null unique references clinics(id) on delete cascade,
  name text not null,
  specialty text not null,
  bio text not null default '',
  photo_url text,
  consultation_fee numeric not null check (consultation_fee >= 0),
  years_of_experience integer not null default 0 check (years_of_experience >= 0),
  rating numeric check (rating >= 0 and rating <= 5)
);

create table slots (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references doctors(id) on delete cascade,
  date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'available' check (status in ('available', 'booked', 'blocked')),
  unique (doctor_id, date, start_time),
  check (end_time > start_time)
);