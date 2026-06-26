-- Bookings: a student requests a lesson slot with a tutor.
-- Lifecycle: pending -> confirmed | declined -> completed | cancelled.
-- Both the student and the booked tutor can read the row; only the student
-- can create it; only the booked tutor can change status (except students
-- can cancel their own while still pending).

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  tutor_id uuid not null references public.tutors(profile_id) on delete cascade,
  scheduled_at timestamptz not null,
  duration_minutes integer not null check (duration_minutes > 0 and duration_minutes <= 480),
  note text,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'declined', 'completed', 'cancelled')),
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index bookings_tutor_id_idx on public.bookings (tutor_id);
create index bookings_student_id_idx on public.bookings (student_id);
create index bookings_scheduled_at_idx on public.bookings (scheduled_at);

-- Auto-bump updated_at on row change.
create or replace function public.touch_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

create trigger bookings_touch_updated_at
  before update on public.bookings
  for each row execute procedure public.touch_updated_at();

alter table public.bookings enable row level security;

-- A student can see their own bookings.
create policy "Students can view their own bookings."
  on public.bookings for select
  using (auth.uid() = student_id);

-- A tutor can see bookings made against them.
create policy "Tutors can view their own bookings."
  on public.bookings for select
  using (auth.uid() = tutor_id);

-- A student can request a booking (insert with their own user id).
create policy "Students can create their own bookings."
  on public.bookings for insert
  with check (
    auth.uid() = student_id
    and status = 'pending'
  );

-- A student can cancel their own booking while it is still pending.
create policy "Students can cancel their own pending bookings."
  on public.bookings for update
  using (auth.uid() = student_id and status = 'pending')
  with check (auth.uid() = student_id and status in ('pending', 'cancelled'));

-- The booked tutor can change the status (confirm / decline / complete).
create policy "Tutors can update bookings assigned to them."
  on public.bookings for update
  using (auth.uid() = tutor_id)
  with check (auth.uid() = tutor_id);

-- No delete policy: bookings are soft-managed via status='cancelled'.
