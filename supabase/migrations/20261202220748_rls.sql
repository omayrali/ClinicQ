alter table clinics enable row level security;
alter table doctors enable row level security;
alter table doctor_schedules enable row level security;
alter table slots enable row level security;
alter table profiles enable row level security;
alter table appointments enable row level security;
alter table notifications enable row level security;

create policy "read own profile" on profiles for select to authenticated
using (id = auth.uid());
create policy "register as patient" on profiles for insert to authenticated
with check (id = auth.uid() and role = 'patient' and clinic_id is null);
create policy "update own profile" on profiles for update to authenticated
using (id = auth.uid());
revoke update on profiles from authenticated;
grant update (name, phone) on profiles to authenticated;

create policy "read clinics" on clinics for select to authenticated using (true);
create policy "read doctors" on doctors for select to authenticated using (true);
create policy "read schedules" on doctor_schedules for select to authenticated using (true);
create policy "read slots" on slots for select to authenticated using (true);

create policy "staff update own doctor" on doctors for update to authenticated
using (clinic_id = (select clinic_id from profiles where id = auth.uid() and role = 'staff'))
with check (clinic_id = (select clinic_id from profiles where id = auth.uid() and role = 'staff'));

create policy "staff update own schedule" on doctor_schedules for update to authenticated
using (doctor_id in (select d.id from doctors d join profiles p on p.clinic_id = d.clinic_id where p.id = auth.uid() and p.role = 'staff'));

revoke update on slots from authenticated;
grant update (status) on slots to authenticated;
create policy "staff add own slots" on slots for insert to authenticated
with check (status = 'available' and doctor_id in (select d.id from doctors d join profiles p on p.clinic_id = d.clinic_id where p.id = auth.uid() and p.role = 'staff'));
create policy "staff remove own free slots" on slots for delete to authenticated
using (status <> 'booked' and doctor_id in (select d.id from doctors d join profiles p on p.clinic_id = d.clinic_id where p.id = auth.uid() and p.role = 'staff'));
create policy "staff update own slots" on slots for update to authenticated
using (doctor_id in (select d.id from doctors d join profiles p on p.clinic_id = d.clinic_id where p.id = auth.uid() and p.role = 'staff'));
create policy "patient update own booked slots" on slots for update to authenticated
using (id in (select slot_id from appointments where patient_id = auth.uid() and status = 'upcoming'))
with check (status in ('available', 'booked'));

revoke update on appointments from authenticated;
grant update (status, slot_id) on appointments to authenticated;
create policy "patient read own appointments" on appointments for select to authenticated
using (patient_id = auth.uid());
create policy "patient book" on appointments for insert to authenticated
with check (patient_id = auth.uid() and status = 'upcoming' and slot_id in (select id from slots where status = 'available'));
create policy "patient cancel or reschedule" on appointments for update to authenticated
using (patient_id = auth.uid() and status = 'upcoming')
with check (patient_id = auth.uid() and status in ('upcoming', 'cancelled') and slot_id in (select id from slots where status <> 'blocked'));
create policy "staff read clinic appointments" on appointments for select to authenticated
using (slot_id in (select s.id from slots s join doctors d on d.id = s.doctor_id join profiles p on p.clinic_id = d.clinic_id where p.id = auth.uid() and p.role = 'staff'));
create policy "staff complete or cancel" on appointments for update to authenticated
using (status = 'upcoming' and slot_id in (select s.id from slots s join doctors d on d.id = s.doctor_id join profiles p on p.clinic_id = d.clinic_id where p.id = auth.uid() and p.role = 'staff'))
with check (status in ('completed', 'cancelled'));

create policy "read own notifications" on notifications for select to authenticated
using (user_id = auth.uid());
create policy "create own notifications" on notifications for insert to authenticated
with check (user_id = auth.uid());
create policy "mark own notifications read" on notifications for update to authenticated
using (user_id = auth.uid());
revoke update on notifications from authenticated;
grant update (is_read) on notifications to authenticated;