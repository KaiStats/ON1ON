import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { action, user_id, public_token, access_token, start_date, end_date, account_id } = await req.json();

    // Plaid configuration
    const PLAID_CLIENT_ID = Deno.env.get('PLAID_CLIENT_ID');
    const PLAID_SECRET = Deno.env.get('PLAID_SECRET');
    const PLAID_ENV = Deno.env.get('PLAID_ENV') || 'sandbox';
    const PLAID_BASE_URL = PLAID_ENV === 'production'
      ? 'https://production.plaid.com'
      : PLAID_ENV === 'development'
      ? 'https://development.plaid.com'
      : 'https://sandbox.plaid.com';

    const plaidHeaders = {
      'Content-Type': 'application/json',
      'PLAID-CLIENT-ID': PLAID_CLIENT_ID || '',
      'PLAID-SECRET': PLAID_SECRET || '',
    };

    // Create Link Token
    if (action === 'create_link_token') {
      const response = await fetch(`${PLAID_BASE_URL}/link/token/create`, {
        method: 'POST',
        headers: plaidHeaders,
        body: JSON.stringify({
          user: { client_user_id: user_id },
          client_name: 'ON1ON.Live',
          products: ['transactions', 'auth', 'identity'],
          country_codes: ['US'],
          language: 'en',
          webhook: `${Deno.env.get('SUPABASE_URL')}/functions/v1/plaid-webhook`,
        }),
      });

      const data = await response.json();

      return new Response(
        JSON.stringify({ link_token: data.link_token }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Exchange Public Token for Access Token
    if (action === 'exchange_public_token') {
      const response = await fetch(`${PLAID_BASE_URL}/item/public_token/exchange`, {
        method: 'POST',
        headers: plaidHeaders,
        body: JSON.stringify({ public_token }),
      });

      const data = await response.json();
      const { access_token: new_access_token, item_id } = data;

      // Get institution info
      const itemResponse = await fetch(`${PLAID_BASE_URL}/item/get`, {
        method: 'POST',
        headers: plaidHeaders,
        body: JSON.stringify({ access_token: new_access_token }),
      });
      const itemData = await itemResponse.json();
      const institution_id = itemData.item?.institution_id;

      let institution_name = 'Unknown Bank';
      if (institution_id) {
        const instResponse = await fetch(`${PLAID_BASE_URL}/institutions/get_by_id`, {
          method: 'POST',
          headers: plaidHeaders,
          body: JSON.stringify({
            institution_id,
            country_codes: ['US'],
          }),
        });
        const instData = await instResponse.json();
        institution_name = instData.institution?.name || institution_name;
      }

      // Store Plaid item
      await supabase.from('plaid_items').insert({
        user_id,
        access_token: new_access_token,
        item_id,
        institution_id,
        institution_name,
        status: 'active',
        last_sync_at: new Date().toISOString(),
      });

      // Get and store accounts
      const accountsResponse = await fetch(`${PLAID_BASE_URL}/accounts/get`, {
        method: 'POST',
        headers: plaidHeaders,
        body: JSON.stringify({ access_token: new_access_token }),
      });
      const accountsData = await accountsResponse.json();

      const { data: plaidItem } = await supabase
        .from('plaid_items')
        .select('id')
        .eq('item_id', item_id)
        .single();

      const accounts = accountsData.accounts.map((acc: any) => ({
        user_id,
        plaid_item_id: plaidItem.id,
        account_id: acc.account_id,
        name: acc.name,
        official_name: acc.official_name,
        type: acc.type,
        subtype: acc.subtype,
        current_balance: acc.balances.current,
        available_balance: acc.balances.available,
      }));

      await supabase.from('bank_accounts').upsert(accounts);

      // Trigger initial transaction sync
      await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/plaid-connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync_transactions',
          access_token: new_access_token,
          user_id,
        }),
      });

      return new Response(
        JSON.stringify({ success: true, item_id }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Sync Transactions
    if (action === 'sync_transactions') {
      const today = new Date();
      const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

      const finalStartDate = start_date || thirtyDaysAgo.toISOString().split('T')[0];
      const finalEndDate = end_date || today.toISOString().split('T')[0];

      const response = await fetch(`${PLAID_BASE_URL}/transactions/get`, {
        method: 'POST',
        headers: plaidHeaders,
        body: JSON.stringify({
          access_token,
          start_date: finalStartDate,
          end_date: finalEndDate,
        }),
      });

      const data = await response.json();

      if (data.transactions) {
        // Get plaid_item_id
        const { data: plaidItem } = await supabase
          .from('plaid_items')
          .select('id')
          .eq('access_token', access_token)
          .single();

        const transactions = data.transactions.map((t: any) => ({
          user_id,
          plaid_item_id: plaidItem?.id,
          transaction_id: t.transaction_id,
          account_id: t.account_id,
          amount: Math.abs(t.amount), // Plaid returns negative for debits
          date: t.date,
          name: t.name,
          merchant_name: t.merchant_name,
          category: t.category,
          pending: t.pending,
          payment_channel: t.payment_channel,
          location: t.location ? JSON.stringify(t.location) : null,
        }));

        // Upsert transactions
        await supabase.from('bank_transactions').upsert(transactions, {
          onConflict: 'transaction_id',
          ignoreDuplicates: false,
        });

        // Auto-categorize transactions
        for (const txn of transactions) {
          const { data: category } = await supabase.rpc('categorize_bank_transaction', {
            p_transaction_name: txn.name,
            p_plaid_categories: txn.category,
          });

          if (category) {
            await supabase
              .from('bank_transactions')
              .update({ categorized_as: category })
              .eq('transaction_id', txn.transaction_id);
          }
        }

        // Update last sync time
        if (plaidItem) {
          await supabase
            .from('plaid_items')
            .update({ last_sync_at: new Date().toISOString() })
            .eq('id', plaidItem.id);
        }

        return new Response(
          JSON.stringify({
            success: true,
            transactions_synced: transactions.length
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, transactions_synced: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get Balances
    if (action === 'get_balances') {
      const response = await fetch(`${PLAID_BASE_URL}/accounts/balance/get`, {
        method: 'POST',
        headers: plaidHeaders,
        body: JSON.stringify({ access_token }),
      });

      const data = await response.json();

      if (data.accounts) {
        for (const acc of data.accounts) {
          await supabase
            .from('bank_accounts')
            .update({
              current_balance: acc.balances.current,
              available_balance: acc.balances.available,
              last_updated: new Date().toISOString(),
            })
            .eq('account_id', acc.account_id);
        }
      }

      return new Response(
        JSON.stringify({ success: true, accounts: data.accounts }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Plaid error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
