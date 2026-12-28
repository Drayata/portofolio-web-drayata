-- What kind of work a project is. Visitors filter by it on /projects; a blank one only shows up under "All".
alter table public.projects add column category text not null default '';

update public.projects set category = case slug
  when 'ruang-usaha-kita' then 'Web app'
  when 'online-bus-ticketing-database' then 'Database'
  when 'focusflow-productivity-app' then 'Mobile app'
end
where slug in ('ruang-usaha-kita', 'online-bus-ticketing-database', 'focusflow-productivity-app');
