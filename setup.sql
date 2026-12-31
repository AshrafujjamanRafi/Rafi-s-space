begin;
create table public.space_owner(id uuid primary key references auth.users);
insert into public.space_owner values ('443525cf-7869-421a-96eb-9b27e6515d20');
alter table public.space_owner enable row level security;
create policy self on public.space_owner for select to authenticated using(id=auth.uid());
grant select on public.space_owner to authenticated;
create table public.categories(title text primary key check(trim(title)<>''), fixed boolean default false);
create table public.finance(kind text not null check(kind in ('expense','income','saving','budget')), amount numeric(14,2) not null check(amount>0),category text references categories(title) on update cascade,check(kind!='expense' or category is not null));
create table public.tasks(priority text,done boolean default false);
create table public.books(author text,genre text,status text,review text,cover text);
create table public.movies(year int,genre text,status text,rating numeric check(rating between 0 and 10),review text,cover text);
create table public.learning(area text not null check(area in ('academic','fde','bcs')),subject text,tags text,star boolean default false,done boolean default false);
create table public.journal(tags text);
create table public.goals(category text,target date,manual int check(manual between 0 and 100));
create table public.milestones(done boolean default false);
create table public.reviews();
create table public.course(total int not null check(total>0));
do $$
declare t text;
begin
foreach t in array array['categories','finance','tasks','books','movies','learning','journal','goals','milestones','reviews','course'] loop
execute format('alter table public.%I add owner_id uuid not null default auth.uid() references space_owner(id), add id uuid unique default gen_random_uuid(), add created_at timestamptz default now()',t);
if t <> 'categories' then
execute format('alter table public.%I add primary key(id), add title text not null check(trim(title)<>''''), add day date, add notes text, add description text, add files text[] default ''{}''',t);
execute format('create index on public.%I(day)',t);
end if;
execute format('alter table public.%I enable row level security',t);
execute format('grant select,insert,update,delete on public.%I to authenticated',t);
execute format('create policy private on public.%I for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid())',t);
end loop;
end $$;
insert into categories(title,fixed,owner_id) select x,true,id from space_owner cross join unnest(array['Personal','Hall and Home','Varsity','Academic']) as x;
alter table milestones add goal uuid not null references goals(id) on delete cascade;
create index on milestones(goal);
create unique index one_course on course(owner_id);
create unique index monthly_budget on finance(date_trunc('month',day::timestamp)) where kind='budget';
create unique index monthly_review on reviews(date_trunc('month',day::timestamp));
insert into storage.buckets(id,name,public) values ('rafi','rafi',false);
create policy rafi_files on storage.objects for all to authenticated using(bucket_id='rafi' and exists(select from public.space_owner where id=auth.uid())) with check(bucket_id='rafi' and exists(select from public.space_owner where id=auth.uid()));
commit;
