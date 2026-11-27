-- Additional SQL for Edge Functions - run in Supabase SQL editor

-- RPC function to increment balance atomically
create or replace function increment_balance(user_id uuid, amount numeric)
returns void language plpgsql security definer as $$
begin
    update profiles
    set balance = balance + amount
    where id = user_id;
end;
$$;

-- Cron job setup (run in Supabase Dashboard -> Extensions -> pg_cron)
-- Schedule daily earnings calculation at 00:05 UTC every day
-- select cron.schedule('daily-earnings', '5 0 * * *', $$
--   select net.http_post(
--     url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/calculate-daily-earnings',
--     headers := jsonb_build_object(
--       'Authorization', 'Bearer YOUR_SERVICE_ROLE_KEY',
--       'Content-Type', 'application/json'
--     ),
--     body := '{}'::jsonb
--   );
-- $$);

-- Alternative: Use pg_cron with direct SQL (simpler, no Edge Function needed)
-- select cron.schedule('daily-earnings-sql', '5 0 * * *', $$
--   with active_investments as (
--     select i.id, i.user_id, i.amount, p.daily_rate
--     from investments i
--     join plans p on p.id = i.plan_id
--     where i.status = 'active'
--     and i.start_date <= now()
--     and i.end_date >= now()
--   ),
--   today_earnings as (
--     select investment_id from earnings
--     where date >= now()::date
--     and date < now()::date + interval '1 day'
--   ),
--   to_process as (
--     select ai.*, (ai.amount * ai.daily_rate / 100) as daily_amount
--     from active_investments ai
--     left join today_earnings te on te.investment_id = ai.id
--     where te.investment_id is null
--   )
--   insert into earnings (investment_id, user_id, amount, date)
--   select id, user_id, daily_amount, now()
--   from to_process;
-- $$);

-- Update completed investments
-- select cron.schedule('complete-investments', '10 0 * * *', $$
--   update investments
--   set status = 'completed'
--   where status = 'active'
--   and end_date <= now();
-- $$);