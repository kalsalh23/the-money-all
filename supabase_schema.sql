-- Run in Supabase SQL editor
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends auth.users)
create table if not exists profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    email text,
    balance numeric default 0,
    created_at timestamptz default now(),
    role text default 'user' check (role in ('user', 'admin'))
);

-- Plans table
create table if not exists plans (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    min_amount numeric not null check (min_amount > 0),
    daily_rate numeric not null check (daily_rate > 0),
    duration_days int not null check (duration_days > 0),
    is_active boolean default true,
    created_at timestamptz default now()
);

-- Investments table
create table if not exists investments (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references profiles(id) on delete cascade,
    plan_id uuid not null references plans(id) on delete cascade,
    amount numeric not null check (amount > 0),
    start_date timestamptz not null default now(),
    end_date timestamptz not null,
    status text default 'active' check (status in ('active', 'completed', 'cancelled')),
    created_at timestamptz default now()
);

-- Earnings table
create table if not exists earnings (
    id uuid primary key default gen_random_uuid(),
    investment_id uuid not null references investments(id) on delete cascade,
    user_id uuid not null references profiles(id) on delete cascade,
    amount numeric not null check (amount >= 0),
    date timestamptz default now()
);

-- Deposits table
create table if not exists deposits (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references profiles(id) on delete cascade,
    amount numeric not null check (amount > 0),
    network text not null,
    tx_hash text,
    status text default 'pending' check (status in ('pending', 'confirmed', 'rejected')),
    created_at timestamptz default now(),
    confirmed_at timestamptz
);

-- Withdrawals table
create table if not exists withdrawals (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references profiles(id) on delete cascade,
    amount numeric not null check (amount > 0),
    fee numeric not null check (fee >= 0),
    net_amount numeric not null check (net_amount >= 0),
    address text not null,
    network text not null,
    status text default 'pending' check (status in ('pending', 'approved', 'rejected', 'completed')),
    created_at timestamptz default now(),
    processed_at timestamptz
);

-- Ads table (for Neero card)
create table if not exists ads (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    description text,
    image_url text,
    link_url text,
    is_active boolean default true,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Policies table
create table if not exists policies (
    id uuid primary key default gen_random_uuid(),
    slug text unique not null,
    title text not null,
    content text not null,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Deposit addresses table (configurable by admin)
create table if not exists deposit_addresses (
    id uuid primary key default gen_random_uuid(),
    network text unique not null,
    address text not null,
    qr_code_url text,
    note text,
    is_active boolean default true,
    updated_at timestamptz default now()
);

-- Enable RLS on all tables
alter table profiles enable row level security;
alter table investments enable row level security;
alter table earnings enable row level security;
alter table deposits enable row level security;
alter table withdrawals enable row level security;
alter table plans enable row level security;
alter table ads enable row level security;
alter table policies enable row level security;
alter table deposit_addresses enable row level security;

-- RLS Policies for profiles
create policy "Users can view own profile" on profiles
    for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles
    for update using (auth.uid() = id);
create policy "Admins can view all profiles" on profiles
    for select using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
create policy "Admins can update all profiles" on profiles
    for update using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

-- RLS Policies for investments
create policy "Users can view own investments" on investments
    for select using (auth.uid() = user_id);
create policy "Users can create investments" on investments
    for insert with check (auth.uid() = user_id);
create policy "Admins can view all investments" on investments
    for select using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

-- RLS Policies for earnings
create policy "Users can view own earnings" on earnings
    for select using (auth.uid() = user_id);
create policy "Admins can view all earnings" on earnings
    for select using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
create policy "System can insert earnings" on earnings
    for insert with check (true);

-- RLS Policies for deposits
create policy "Users can view own deposits" on deposits
    for select using (auth.uid() = user_id);
create policy "Users can create deposits" on deposits
    for insert with check (auth.uid() = user_id);
create policy "Admins can view all deposits" on deposits
    for select using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
create policy "Admins can update deposits" on deposits
    for update using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

-- RLS Policies for withdrawals
create policy "Users can view own withdrawals" on withdrawals
    for select using (auth.uid() = user_id);
create policy "Users can create withdrawals" on withdrawals
    for insert with check (auth.uid() = user_id);
create policy "Admins can view all withdrawals" on withdrawals
    for select using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
create policy "Admins can update withdrawals" on withdrawals
    for update using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

-- RLS Policies for plans
create policy "Anyone can view active plans" on plans
    for select using (is_active = true);
create policy "Admins can manage plans" on plans
    for all using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

-- RLS Policies for ads
create policy "Anyone can view active ads" on ads
    for select using (is_active = true);
create policy "Admins can manage ads" on ads
    for all using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

-- RLS Policies for policies
create policy "Anyone can view policies" on policies
    for select using (true);
create policy "Admins can manage policies" on policies
    for all using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

-- RLS Policies for deposit_addresses
create policy "Anyone can view active deposit addresses" on deposit_addresses
    for select using (is_active = true);
create policy "Admins can manage deposit addresses" on deposit_addresses
    for all using (
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
    insert into public.profiles (id, email, role)
    values (new.id, new.email, 'user');
    return new;
end;
$$;

-- Trigger for new user signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

-- Function to update updated_at timestamp
create or replace function public.update_updated_at()
returns trigger language plpgsql security definer as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

-- Triggers for updated_at
drop trigger if exists update_ads_updated_at on ads;
create trigger update_ads_updated_at
    before update on ads
    for each row execute procedure public.update_updated_at();

drop trigger if exists update_policies_updated_at on policies;
create trigger update_policies_updated_at
    before update on policies
    for each row execute procedure public.update_updated_at();

drop trigger if exists update_deposit_addresses_updated_at on deposit_addresses;
create trigger update_deposit_addresses_updated_at
    before update on deposit_addresses
    for each row execute procedure public.update_updated_at();

-- Indexes for performance
create index if not exists idx_investments_user_id on investments(user_id);
create index if not exists idx_investments_status on investments(status);
create index if not exists idx_earnings_user_id on earnings(user_id);
create index if not exists idx_earnings_date on earnings(date);
create index if not exists idx_deposits_user_id on deposits(user_id);
create index if not exists idx_deposits_status on deposits(status);
create index if not exists idx_withdrawals_user_id on withdrawals(user_id);
create index if not exists idx_withdrawals_status on withdrawals(status);

-- Insert default plans
insert into plans (name, min_amount, daily_rate, duration_days, is_active) values
    ('Basic', 10, 1.5, 30, true),
    ('Silver', 100, 2.0, 60, true),
    ('Gold', 500, 2.5, 90, true),
    ('VIP', 1000, 3.0, 180, true)
on conflict do nothing;

-- Insert default policies
insert into policies (slug, title, content) values
    ('privacy', 'Privacy Policy', 'We respect your privacy. Personal data is used only to operate your account and investments. We do not share data with third parties except as required by law.'),
    ('terms', 'Terms of Service', 'By using this service you agree to the terms. Investments carry risk. Returns are not guaranteed. You are responsible for your own decisions.'),
    ('withdrawal', 'Withdrawal & Fee Policy', 'A 5% fee applies to all withdrawals. Minimum withdrawal amounts may apply. Processing times vary by network.'),
    ('risk', 'Risk Disclaimer', 'Cloud mining and investing involve risk of loss. Past performance does not guarantee future results. Only invest what you can afford to lose.')
on conflict (slug) do nothing;

-- Insert default deposit addresses (placeholders - update via admin panel)
insert into deposit_addresses (network, address, note, is_active) values
    ('USDT-TRC20', 'TRX_ADDRESS_PLACEHOLDER', 'Tron network (TRC20)', true),
    ('USDT-BEP20', 'BSC_ADDRESS_PLACEHOLDER', 'BSC network (BEP20)', true),
    ('USDT-ERC20', 'ETH_ADDRESS_PLACEHOLDER', 'Ethereum network (ERC20)', true),
    ('BTC', 'BTC_ADDRESS_PLACEHOLDER', 'Bitcoin network', true),
    ('BNB', 'BNB_ADDRESS_PLACEHOLDER', 'BNB Chain (BEP20)', true)
on conflict (network) do nothing;

-- ============================================================
-- Wallet connection & 20% reserve migration (run once on existing DB)
-- ============================================================
alter table profiles add column if not exists wallet_address text;
alter table profiles add column if not exists reserved_balance numeric default 0;

alter table deposits add column if not exists retained numeric default 0;
alter table deposits add column if not exists transferred numeric default 0;
alter table deposits add column if not exists dest_address text;

alter table withdrawals add column if not exists tx_hash text;

-- Backfill: ensure existing users have reserved_balance = 0
update profiles set reserved_balance = coalesce(reserved_balance, 0) where reserved_balance is null;