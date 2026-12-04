create function public.clinics_near(p_lat double precision, p_lng double precision)
returns table (
  id uuid,
  name text,
  address text,
  phone text,
  latitude double precision,
  longitude double precision,
  distance_km double precision
)
language sql
stable
as $$
  select
    c.id,
    c.name,
    c.address,
    c.phone,
    extensions.st_y(c.location::extensions.geometry) as latitude,
    extensions.st_x(c.location::extensions.geometry) as longitude,
    extensions.st_distance(
      c.location,
      extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography
    ) / 1000 as distance_km
  from public.clinics c
  where c.location is not null
  order by distance_km;
$$;
