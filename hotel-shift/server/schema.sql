-- Private schema. Only the server connects with database credentials.
create schema hotel_shift;
revoke all on schema hotel_shift from public, anon, authenticated;
create table hotel_shift.teacher_keys (
 key_hash text primary key check (key_hash ~ '^[a-f0-9]{64}$')
);
create table hotel_shift.attempts (
 id bigint generated always as identity primary key,
 participant integer not null check (participant between 1 and 99999),
 initial text not null check (initial ~ '^[А-ЯЁA-Z]$'),
 variant smallint not null check (variant between 1 and 5),
 finished_at timestamptz not null,
 received_at timestamptz not null default now(),
 flags text not null check (flags ~ '^[01]{12}$'),
 answer text not null check (char_length(answer) between 2 and 900),
 review smallint check (review between 0 and 3),
 unique(participant, initial, variant, finished_at)
);
create index attempts_rate on hotel_shift.attempts (participant, initial, received_at);
alter table hotel_shift.teacher_keys enable row level security;
alter table hotel_shift.attempts enable row level security;
revoke all on all tables in schema hotel_shift from public, anon, authenticated;
revoke all on all sequences in schema hotel_shift from public, anon, authenticated;
