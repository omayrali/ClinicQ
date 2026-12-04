delete from auth.users
where id::text like '30000000-%' or id::text like '40000000-%';

delete from clinics
where id::text like '10000000-%';

insert into clinics (id, name, address, phone, location) values
  ('10000000-0000-0000-0000-000000000001', 'Ahmed Hassan Clinic', '12 Road 9, Maadi, Cairo', '02 2358 1234', extensions.st_setsrid(extensions.st_makepoint(31.2569, 29.9602), 4326)::extensions.geography),
  ('10000000-0000-0000-0000-000000000002', 'Sara Mahmoud Clinic', '8 Brazil St, Zamalek, Cairo', '02 2735 4410', extensions.st_setsrid(extensions.st_makepoint(31.2197, 30.0626), 4326)::extensions.geography),
  ('10000000-0000-0000-0000-000000000003', 'Youssef Adel Clinic', '21 Gameat El Dewal St, Al Mohandessin, Giza', '02 3761 2290', extensions.st_setsrid(extensions.st_makepoint(31.2, 30.0561), 4326)::extensions.geography),
  ('10000000-0000-0000-0000-000000000004', 'Khaled Samir Clinic', '5 Baghdad St, Heliopolis, Cairo', '02 2418 7765', extensions.st_setsrid(extensions.st_makepoint(31.326, 30.09), 4326)::extensions.geography),
  ('10000000-0000-0000-0000-000000000005', 'Mona Khalil Clinic', '40 Abbas El Akkad St, Nasr City, Cairo', '02 2271 9038', extensions.st_setsrid(extensions.st_makepoint(31.3446, 30.0561), 4326)::extensions.geography),
  ('10000000-0000-0000-0000-000000000006', 'Rania Fouad Clinic', 'Mall of Mostakbal, El Mostakbal City, Cairo', '02 2650 3317', extensions.st_setsrid(extensions.st_makepoint(31.6, 30.05), 4326)::extensions.geography)
on conflict (id) do nothing;

insert into doctors (id, clinic_id, name, gender, specialty, bio, consultation_fee, years_of_experience, rating) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Dr. Ahmed Hassan', 'male', 'Cardiology',
   'Dr. Ahmed Hassan is a consultant cardiologist with 15 years of experience. He focuses on preventing heart disease and on follow-up care after treatment. He sees patients with high blood pressure, chest pain and heart rhythm problems.',
   600, 15, 4.8),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'Dr. Sara Mahmoud', 'female', 'Dermatology',
   'Dr. Sara Mahmoud is a dermatologist with 9 years of experience. She treats skin, hair and nail conditions in adults and teenagers, including acne, eczema and hair loss. Every visit ends with a clear treatment plan.',
   450, 9, 4.6),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'Dr. Youssef Adel', 'male', 'Pediatrics',
   'Dr. Youssef Adel is a pediatrician with 12 years of experience caring for children from newborns to teenagers. He handles routine checkups, vaccinations and common childhood illnesses, and explains each step to parents.',
   400, 12, 4.9),
  ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', 'Dr. Khaled Samir', 'male', 'Orthopedics',
   'Dr. Khaled Samir is an orthopedic specialist with 7 years of experience. He treats bone, joint and sports injuries, including fractures, back pain and knee problems, and helps patients plan their recovery.',
   550, 7, 4.4),
  ('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000005', 'Dr. Mona Khalil', 'female', 'Dentistry',
   'Dr. Mona Khalil is a general dentist with 5 years of experience. She offers checkups, cleanings and fillings, and takes time to explain each treatment before starting.',
   350, 5, null),
  ('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000006', 'Dr. Rania Fouad', 'female', 'ENT',
   'Dr. Rania Fouad is an ear, nose and throat specialist with 11 years of experience. She treats allergies, sinus problems, hearing complaints and throat infections in adults and children.',
   500, 11, 4.7)
on conflict (id) do nothing;

insert into doctor_schedules (doctor_id, slot_minutes, working_days) values
  ('20000000-0000-0000-0000-000000000001', 30, '[{"dayOfWeek": 0, "startTime": "09:00", "endTime": "12:00"}, {"dayOfWeek": 2, "startTime": "09:00", "endTime": "12:00"}]'),
  ('20000000-0000-0000-0000-000000000002', 30, '[{"dayOfWeek": 1, "startTime": "10:00", "endTime": "13:00"}]'),
  ('20000000-0000-0000-0000-000000000003', 20, '[{"dayOfWeek": 0, "startTime": "16:00", "endTime": "18:00"}]'),
  ('20000000-0000-0000-0000-000000000004', 30, '[{"dayOfWeek": 3, "startTime": "12:00", "endTime": "16:00"}, {"dayOfWeek": 6, "startTime": "12:00", "endTime": "16:00"}]'),
  ('20000000-0000-0000-0000-000000000005', 15, '[{"dayOfWeek": 1, "startTime": "14:00", "endTime": "18:00"}, {"dayOfWeek": 4, "startTime": "14:00", "endTime": "18:00"}]'),
  ('20000000-0000-0000-0000-000000000006', 30, '[{"dayOfWeek": 2, "startTime": "09:00", "endTime": "11:00"}]')
on conflict (doctor_id) do nothing;

do $$
declare
  u record;
begin
  for u in
    select * from (values
      ('30000000-0000-0000-0000-000000000001', 'p1@c.com', 'Omar Khaled', '01012345678', 'patient', null),
      ('30000000-0000-0000-0000-000000000002', 'p2@c.com', 'Nour Ibrahim', '01123456789', 'patient', null),
      ('30000000-0000-0000-0000-000000000003', 'p3@c.com', 'Hana Tarek', '01234567890', 'patient', null),
      ('30000000-0000-0000-0000-000000000004', 'p4@c.com', 'Omayr Ali', '01234567890', 'patient', null),
      ('40000000-0000-0000-0000-000000000001', 's1@c.com', 'Mariam Fathy', '0225001001', 'staff', '10000000-0000-0000-0000-000000000001'),
      ('40000000-0000-0000-0000-000000000002', 's2@c.com', 'Ali Mahmoud', '0225001002', 'staff', '10000000-0000-0000-0000-000000000002'),
      ('40000000-0000-0000-0000-000000000003', 's3@c.com', 'Dina Samir', '0225001003', 'staff', '10000000-0000-0000-0000-000000000003'),
      ('40000000-0000-0000-0000-000000000004', 's4@c.com', 'Hassan Reda', '0225001004', 'staff', '10000000-0000-0000-0000-000000000004'),
      ('40000000-0000-0000-0000-000000000005', 's5@c.com', 'Rana Ashraf', '0225001005', 'staff', '10000000-0000-0000-0000-000000000005'),
      ('40000000-0000-0000-0000-000000000006', 's6@c.com', 'Tamer Wael', '0225001006', 'staff', '10000000-0000-0000-0000-000000000006')
    ) as v(id, email, name, phone, role, clinic_id)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    ) values (
      '00000000-0000-0000-0000-000000000000', u.id::uuid, 'authenticated', 'authenticated', u.email,
      extensions.crypt('12345678', extensions.gen_salt('bf')), now(),
      '', '', '', '',
      '{"provider": "email", "providers": ["email"]}',
      jsonb_build_object('name', u.name, 'phone', u.phone),
      now(), now()
    )
    on conflict (id) do nothing;

    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (
      gen_random_uuid(), u.id::uuid, u.id,
      jsonb_build_object('sub', u.id, 'email', u.email),
      'email', now(), now(), now()
    )
    on conflict do nothing;

    insert into profiles (id, name, phone, role, clinic_id)
    values (u.id::uuid, u.name, u.phone, u.role, u.clinic_id::uuid)
    on conflict (id) do nothing;
  end loop;
end $$;

insert into slots (doctor_id, date, start_time, end_time, status)
select
  s.doctor_id,
  d.day,
  t::time,
  (t + make_interval(mins => s.slot_minutes))::time,
  'available'
from doctor_schedules s
cross join lateral jsonb_array_elements(s.working_days) as w(item)
cross join lateral (
  select current_date - 7 + i as day from generate_series(0, 21) as i
) as d
cross join lateral generate_series(
  d.day + (w.item ->> 'startTime')::time,
  d.day + (w.item ->> 'endTime')::time - make_interval(mins => s.slot_minutes),
  make_interval(mins => s.slot_minutes)
) as t
where extract(dow from d.day) = (w.item ->> 'dayOfWeek')::int
on conflict (doctor_id, date, start_time) do nothing;

insert into appointments (id, patient_id, slot_id, status, created_at) values
  ('50000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001',
   (select id from slots where doctor_id = '20000000-0000-0000-0000-000000000001' and date > current_date order by date, start_time limit 1),
   'upcoming', now() - interval '3 days'),
  ('50000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000001',
   (select id from slots where doctor_id = '20000000-0000-0000-0000-000000000002' and date > current_date order by date, start_time limit 1),
   'upcoming', now() - interval '2 days'),
  ('50000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000002',
   (select id from slots where doctor_id = '20000000-0000-0000-0000-000000000001' and date > current_date order by date, start_time offset 1 limit 1),
   'upcoming', now() - interval '1 day'),
  ('50000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000001',
   (select id from slots where doctor_id = '20000000-0000-0000-0000-000000000001' and date < current_date order by date desc, start_time desc limit 1),
   'completed', now() - interval '9 days'),
  ('50000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000002',
   (select id from slots where doctor_id = '20000000-0000-0000-0000-000000000002' and date < current_date order by date desc, start_time desc limit 1),
   'cancelled', now() - interval '8 days')
on conflict (id) do nothing;

update slots
set status = 'booked'
where id in (select slot_id from appointments where status <> 'cancelled');

insert into notifications (id, user_id, appointment_id, type, title, message, is_read, created_at) values
  ('60000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001',
   'confirmation', 'Appointment confirmed', 'Your appointment with Dr. Ahmed Hassan is confirmed.', true, now() - interval '3 days'),
  ('60000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000002',
   'reschedule', 'Appointment rescheduled', 'Your appointment with Dr. Sara Mahmoud was moved to a new time.', false, now() - interval '2 days'),
  ('60000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001',
   'reminder', 'Upcoming appointment', 'Reminder: you have an appointment with Dr. Ahmed Hassan soon.', false, now() - interval '1 hour'),
  ('60000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000001', null,
   'general', 'Welcome to ClinicQ', 'Browse doctors and book your first appointment.', true, now() - interval '10 days'),
  ('60000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000005',
   'cancellation', 'Appointment cancelled', 'Your appointment with Dr. Sara Mahmoud was cancelled.', false, now() - interval '8 days'),
  ('60000000-0000-0000-0000-000000000006', '30000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000003',
   'confirmation', 'Appointment confirmed', 'Your appointment with Dr. Ahmed Hassan is confirmed.', true, now() - interval '1 day'),
  ('60000000-0000-0000-0000-000000000007', '30000000-0000-0000-0000-000000000002', null,
   'general', 'Welcome to ClinicQ', 'Browse doctors and book your first appointment.', true, now() - interval '10 days'),
  ('60000000-0000-0000-0000-000000000008', '30000000-0000-0000-0000-000000000003', null,
   'general', 'Welcome to ClinicQ', 'Browse doctors and book your first appointment.', false, now() - interval '5 days')
on conflict (id) do nothing;
