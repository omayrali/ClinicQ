create extension if not exists postgis with schema extensions;

alter table clinics
  add column location extensions.geography(Point, 4326);

create index clinics_location_idx on clinics using gist (location);
