create view public.clinics_with_coordinates
with (security_invoker = true)
as
select
  id,
  name,
  address,
  phone,
  extensions.st_y(location::extensions.geometry) as latitude,
  extensions.st_x(location::extensions.geometry) as longitude
from public.clinics;
