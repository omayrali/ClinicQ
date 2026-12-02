create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  phone text,
  role text not null default 'patient' check (role in ('patient', 'staff')),
  clinic_id uuid references clinics(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint profiles_role_clinic_check check (
    (role = 'patient' and clinic_id is null)
    or (role = 'staff' and clinic_id is not null)
  )
);

create table doctor_schedules (
  doctor_id uuid primary key references doctors(id) on delete cascade,
  slot_minutes integer not null default 30 check (slot_minutes > 0),
  working_days jsonb not null default '[]'
);