import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  // #region agent log
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  console.log('[DEBUG-H1-H2-H3] createClient called', { 
    hasUrl: !!url, 
    hasKey: !!key,
    urlValue: url ? url.substring(0, 30) + '...' : 'UNDEFINED',
    keyLength: key ? key.length : 0,
    nodeEnv: process.env.NODE_ENV 
  });
  fetch('http://127.0.0.1:7244/ingest/0732d9b3-f95e-4664-b66e-39d12ae05d37',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'client.ts:createClient',message:'Supabase client creation',data:{hasUrl:!!url,hasKey:!!key,urlPrefix:url?.substring(0,30),keyLength:key?.length},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1-H2-H3'})}).catch(()=>{});
  // #endregion
  
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}














