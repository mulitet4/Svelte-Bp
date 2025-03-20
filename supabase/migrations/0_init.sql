-- Create a table for user profiles
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  "name" text,
  updated_at timestamp with time zone,
  created_at timestamp with time zone default now()
);
-- Set up Row Level Security (RLS)
-- See https://supabase.com/docs/guides/auth/row-level-security for more details.
alter table profiles
  enable row level security;

create policy "Profiles are viewable by self." on profiles
  for select using (auth.uid() = id);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

-- Create Stripe Customer Table
-- One stripe customer per user (PK enforced)
-- Limit RLS policies -- mostly only server side access
create table stripe_customers (
  user_id uuid references auth.users on delete cascade not null primary key,
  stripe_customer_id text unique,
  updated_at timestamp with time zone,
  created_at timestamp with time zone default now()
);
alter table stripe_customers enable row level security;

-- Create enum for stripe payment mode
-- Used to differentiate between one-time payments and subscriptions
-- If user has bought a product with a one-time payment, they should not be able to buy it again with a subscription
create type stripe_payment_mode as enum (
  'payment',
  'subscription'
);

-- Create table for user products
-- Used to store which products a user has access to and how they paid for them.
create table user_products (
    user_id uuid not null,
    stripe_product_id text not null,
    type stripe_payment_mode not null,
    created_at timestamp with time zone not null default now(),
    updated_at timestamp with time zone null,
    constraint user_products_pkey primary key (user_id, stripe_product_id, type),
    constraint user_products_user_id_fkey foreign key (user_id) references auth.users (id) on update cascade on delete cascade
  );
alter table user_products enable row level security;

-- Create table for user credits
-- Used to store the credits a user has
create table user_credits (
  user_id uuid primary key not null,
  credits integer not null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone null,
  constraint user_credits_user_id_fkey foreign key (user_id) references auth.users (id) on update cascade on delete cascade
);
alter table user_credits enable row level security;

-- Create a table for credit transactions
-- Used to store the transactions that affect user credits
create table credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  type text not null,
  amount integer not null,
  description text not null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone null,
  constraint credit_transactions_user_id_fkey foreign key (user_id) references auth.users (id) on update cascade on delete cascade
);
alter table credit_transactions enable row level security;

-- Create a table for "Contact Us" form submissions
-- Limit RLS policies -- only server side access
create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  "name" text,
  email text,
  "subject" text,
  body text,
  updated_at timestamp with time zone,
  created_at timestamp with time zone default now()
);
alter table contact_messages enable row level security;

-- This trigger automatically creates a profile entry when a new user signs up via Supabase Auth.
-- See https://supabase.com/docs/guides/auth/managing-user-data#using-triggers for more details.
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, "name")
  values (new.id, new.raw_user_meta_data->>'name');

  insert into public.user_credits (user_id, credits)
  values (new.id, 0);
  return new;
end;
$$ language plpgsql security definer;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function to check whether a user has password set
create function public.user_password_set()
returns boolean as $$
begin
  return exists (select 1 from auth.users where id = auth.uid() and length(auth.users.encrypted_password) > 0);
end;
$$ language plpgsql security definer;

-- Function to increment user credits
create or replace function increment_user_credits(user_id_param uuid, increment_amount int)
returns void as $$
begin
  update user_credits
  set 
    credits = credits + increment_amount,
    updated_at = now()
  where user_id = user_id_param;
end;
$$ language plpgsql security definer;

-- Function to decrement user credits
create or replace function decrement_user_credits(user_id_param uuid, decrement_amount int)
returns void as $$
begin
  update user_credits
  set 
    credits = credits - decrement_amount,
    updated_at = now()
  where user_id = user_id_param;
end;
$$ language plpgsql security definer;