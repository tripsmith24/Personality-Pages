-- Personality Pages Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension (usually enabled by default)
create extension if not exists "uuid-ossp";

-- ===========================================
-- PROFILES TABLE
-- Extends auth.users with additional profile data
-- ===========================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  name text,
  headline text,
  photo_url text,
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Profiles policies
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can delete their own profile"
  on public.profiles for delete
  using (auth.uid() = id);

-- ===========================================
-- ASSESSMENT TYPE ENUM
-- ===========================================
create type assessment_type as enum (
  'working_genius',
  'cliftonstrengths',
  'big_five',
  'enneagram',
  'predictive_index',
  'mbti',
  'hogan'
);

-- ===========================================
-- ASSESSMENTS TABLE
-- Stores uploaded assessment data
-- ===========================================
create table public.assessments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type assessment_type not null,
  raw_text text,
  raw_file_url text,
  parsed_data jsonb,
  confirmed boolean default false,
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.assessments enable row level security;

-- Assessments policies
create policy "Users can view their own assessments"
  on public.assessments for select
  using (auth.uid() = user_id);

create policy "Users can insert their own assessments"
  on public.assessments for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own assessments"
  on public.assessments for update
  using (auth.uid() = user_id);

create policy "Users can delete their own assessments"
  on public.assessments for delete
  using (auth.uid() = user_id);

-- ===========================================
-- PROFILE SUMMARIES TABLE
-- AI-generated personality synthesis
-- ===========================================
create table public.profile_summaries (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content jsonb not null,
  version integer default 1,
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.profile_summaries enable row level security;

-- Profile summaries policies
create policy "Users can view their own summaries"
  on public.profile_summaries for select
  using (auth.uid() = user_id);

create policy "Users can insert their own summaries"
  on public.profile_summaries for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own summaries"
  on public.profile_summaries for update
  using (auth.uid() = user_id);

create policy "Users can delete their own summaries"
  on public.profile_summaries for delete
  using (auth.uid() = user_id);

-- ===========================================
-- CONVERSATIONS TABLE
-- Chat history for reflection conversations
-- ===========================================
create table public.conversations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text,
  messages jsonb default '[]'::jsonb,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.conversations enable row level security;

-- Conversations policies
create policy "Users can view their own conversations"
  on public.conversations for select
  using (auth.uid() = user_id);

create policy "Users can insert their own conversations"
  on public.conversations for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own conversations"
  on public.conversations for update
  using (auth.uid() = user_id);

create policy "Users can delete their own conversations"
  on public.conversations for delete
  using (auth.uid() = user_id);

-- ===========================================
-- GROWTH PATHS TABLE
-- AI-generated growth recommendations
-- ===========================================
create table public.growth_paths (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  emphases jsonb not null,
  practices jsonb not null,
  experiment text,
  reflection_prompt text,
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.growth_paths enable row level security;

-- Growth paths policies
create policy "Users can view their own growth paths"
  on public.growth_paths for select
  using (auth.uid() = user_id);

create policy "Users can insert their own growth paths"
  on public.growth_paths for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own growth paths"
  on public.growth_paths for update
  using (auth.uid() = user_id);

create policy "Users can delete their own growth paths"
  on public.growth_paths for delete
  using (auth.uid() = user_id);

-- ===========================================
-- FUNCTION: Handle new user signup
-- Automatically creates a profile when a user signs up
-- ===========================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to call function on user creation
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ===========================================
-- STORAGE BUCKET
-- For profile photos and uploaded PDFs
-- ===========================================
-- Run these in a separate query if they fail (bucket might already exist)

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('assessments', 'assessments', false)
on conflict (id) do nothing;

-- Storage policies for avatars (public read, authenticated write)
create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can update their own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete their own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policies for assessment files (private)
create policy "Users can view their own assessment files"
  on storage.objects for select
  using (
    bucket_id = 'assessments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can upload their own assessment files"
  on storage.objects for insert
  with check (
    bucket_id = 'assessments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete their own assessment files"
  on storage.objects for delete
  using (
    bucket_id = 'assessments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ===========================================
-- INDEXES
-- For better query performance
-- ===========================================
create index assessments_user_id_idx on public.assessments(user_id);
create index assessments_type_idx on public.assessments(type);
create index profile_summaries_user_id_idx on public.profile_summaries(user_id);
create index conversations_user_id_idx on public.conversations(user_id);
create index growth_paths_user_id_idx on public.growth_paths(user_id);
