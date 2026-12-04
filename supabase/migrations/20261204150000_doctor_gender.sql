alter table doctors
  add column gender text check (gender in ('male', 'female'));
