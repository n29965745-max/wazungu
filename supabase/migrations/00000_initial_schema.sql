-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Profiles Table (extends auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade not null primary key,
  role text check (role in ('tutor', 'student')),
  first_name text,
  last_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Tutors Table (additional info for tutors)
create table public.tutors (
  profile_id uuid references public.profiles(id) on delete cascade not null primary key,
  bio text,
  hourly_rate_ksh integer default 1000,
  years_experience integer default 0,
  video_url text,
  is_verified boolean default false,
  is_available boolean default true
);

-- Create Students Table (additional info for students)
create table public.students (
  profile_id uuid references public.profiles(id) on delete cascade not null primary key,
  learning_goal text,
  proficiency_level text check (proficiency_level in ('beginner', 'intermediate', 'advanced'))
);

-- Set up Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.tutors enable row level security;
alter table public.students enable row level security;

-- Policies for profiles
create policy "Public profiles are viewable by everyone."
  on public.profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on public.profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on public.profiles for update
  using ( auth.uid() = id );

-- Policies for tutors
create policy "Tutors are viewable by everyone."
  on public.tutors for select
  using ( true );

create policy "Tutors can insert their own profile."
  on public.tutors for insert
  with check ( auth.uid() = profile_id );

create policy "Tutors can update own profile."
  on public.tutors for update
  using ( auth.uid() = profile_id );

-- Policies for students
create policy "Students are viewable by everyone."
  on public.students for select
  using ( true );

create policy "Students can insert their own profile."
  on public.students for insert
  with check ( auth.uid() = profile_id );

create policy "Students can update own profile."
  on public.students for update
  using ( auth.uid() = profile_id );

-- Functions and Triggers
create or replace function public.handle_new_user()
returns trigger as $$
begin
  -- The role will be set during the onboarding flow, 
  -- so we just insert the id initially
  insert into public.profiles (id)
  values (new.id);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to automatically create a profile record when a new user signs up
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
