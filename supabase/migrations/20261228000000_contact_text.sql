-- The sentence in the contact panel, until now fixed in the code. The default keeps the current text for the existing row.
alter table public.site_profile add column contact_text text not null
  default 'I’m open to internship and junior web development roles where careful frontend work and thoughtful engineering matter.';
