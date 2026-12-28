-- Images shown on the case study next to the cover in image_url: up to 4, so 5 per project.
alter table public.projects add column extra_images text[] not null default '{}' check (cardinality(extra_images) <= 4);
