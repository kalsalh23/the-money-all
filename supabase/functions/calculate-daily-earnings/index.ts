import { createClient } from 'npm:@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables')
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    })

    const now = new Date()
    const today = now.toISOString().split('T')[0]

    // Get all active investments that haven't ended
    const { data: investments, error: invError } = await supabase
      .from('investments')
      .select('id, user_id, plan_id, amount, start_date, end_date')
      .eq('status', 'active')
      .lte('start_date', now.toISOString())
      .gte('end_date', now.toISOString())

    if (invError) throw invError

    if (!investments || investments.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No active investments found', processed: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get plans for daily rates
    const planIds = [...new Set(investments.map(inv => inv.plan_id))]
    const { data: plans, error: plansError } = await supabase
      .from('plans')
      .select('id, daily_rate')
      .in('id', planIds)

    if (plansError) throw plansError

    const planMap = new Map(plans.map(p => [p.id, p.daily_rate]))

    let processed = 0
    const errors = []

    for (const inv of investments) {
      const dailyRate = planMap.get(inv.plan_id)
      if (!dailyRate) continue

      // Check if earnings already recorded for today
      const { data: existing } = await supabase
        .from('earnings')
        .select('id')
        .eq('investment_id', inv.id)
        .gte('date', `${today}T00:00:00`)
        .lte('date', `${today}T23:59:59`)
        .limit(1)

      if (existing && existing.length > 0) {
        continue // Already processed today
      }

      const dailyAmount = (Number(inv.amount) * Number(dailyRate)) / 100

      // Insert earnings record
      const { error: earnError } = await supabase
        .from('earnings')
        .insert({
          investment_id: inv.id,
          user_id: inv.user_id,
          amount: dailyAmount,
          date: now.toISOString(),
        })

      if (earnError) {
        errors.push({ investment: inv.id, error: earnError.message })
        continue
      }

      // Update user balance
      const { error: balError } = await supabase.rpc('increment_balance', {
        user_id: inv.user_id,
        amount: dailyAmount,
      })

      if (balError) {
        // Fallback: manual update
        const { data: profile } = await supabase
          .from('profiles')
          .select('balance')
          .eq('id', inv.user_id)
          .single()

        if (profile) {
          await supabase
            .from('profiles')
            .update({ balance: Number(profile.balance) + dailyAmount })
            .eq('id', inv.user_id)
        }
      }

      // Check if investment completed
      const endDate = new Date(inv.end_date)
      if (endDate <= now) {
        await supabase
          .from('investments')
          .update({ status: 'completed' })
          .eq('id', inv.id)
      }

      processed++
    }

    return new Response(
      JSON.stringify({
        message: 'Daily earnings calculation completed',
        processed,
        errors: errors.length > 0 ? errors : undefined,
        date: today,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})