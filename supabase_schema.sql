-- 1. Create Snaps Table
create table public.snaps (
  id uuid default gen_random_uuid() primary key,
  sender_id text not null, -- Firebase UID
  receiver_id text not null, -- Firebase UID
  media_url text,
  media_type text check (media_type in ('image', 'video', 'text')),
  content text, -- For text messages or caption
  caption text,
  duration int default 10,
  status text default 'sent' check (status in ('sent', 'delivered', 'opened')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  expires_at timestamp with time zone default timezone('utc'::text, now() + interval '24 hours') not null,
  opened_at timestamp with time zone
);

-- 2. Enable RLS
alter table public.snaps enable row level security;

-- 3. RLS Policies
create policy "Public access for demo (Insecure without Auth Sync)"
on public.snaps for all
to anon
using (true)
with check (true);

-- 4. Storage Buckets
insert into storage.buckets (id, name, public) values ('snaps', 'snaps', true);
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);

create policy "Snaps Storage Policies"
on storage.objects for all
to anon
using ( bucket_id = 'snaps' )
with check ( bucket_id = 'snaps' );

create policy "Avatars Storage Policies"
on storage.objects for all
to anon
using ( bucket_id = 'avatars' )
with check ( bucket_id = 'avatars' );
