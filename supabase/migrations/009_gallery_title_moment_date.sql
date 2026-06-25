-- Gallery title + moment date enforcement (matches app forms)

update public.moments
set moment_date = coalesce(moment_date, created_at::date, current_date)
where moment_date is null;

alter table public.moments
  alter column moment_date set default current_date;

alter table public.moments
  alter column moment_date set not null;

alter table public.gallery_images
  drop constraint if exists gallery_images_title_not_blank;

alter table public.gallery_images
  add constraint gallery_images_title_not_blank check (length(trim(title)) > 0);
