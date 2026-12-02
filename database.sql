create table categories (
  id bigint generated always as identity primary key,
  name text not null
);

create table tasks (
  id bigint generated always as identity primary key,
  title text not null,
  description text,
  completed boolean default false,
  category_id bigint references categories(id)
);

alter table categories enable row level security;
alter table tasks enable row level security;

grant usage on schema public to anon;
grant select, insert, update, delete on table categories to anon;
grant select, insert, update, delete on table tasks to anon;
grant usage, select on all sequences in schema public to anon;

create policy "public all categories" on categories
  for all to anon using (true) with check (true);
create policy "public all tasks" on tasks
  for all to anon using (true) with check (true);

insert into categories (name) values ('University'), ('Work'), ('Personal');
insert into tasks (title, description, category_id) values
  ('Finish project', 'Team project', 1),
  ('Send report', null, 2),
  ('Buy groceries', null, 3);
