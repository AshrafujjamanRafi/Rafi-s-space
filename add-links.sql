-- Run once in the existing Rafi's Space project. Safe to repeat.
begin;
do $$
declare t text;
begin
  foreach t in array array['categories','finance','tasks','books','movies','learning','journal','goals','milestones','reviews','course'] loop
    execute format('alter table public.%I add column if not exists links jsonb not null default ''[]''::jsonb',t);
  end loop;
end $$;
alter table public.learning add column if not exists filenames jsonb not null default '{}'::jsonb;
notify pgrst, 'reload schema';
commit;
