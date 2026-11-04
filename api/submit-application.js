import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import { getFirebaseMessaging } from './_firebaseAdmin.js';

let supabaseClient = null;

function getSupabaseClient() {
  if (supabaseClient) {
    return supabaseClient;
  }
  const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase credentials are not configured on the server.');
  }

  supabaseClient = createClient(supabaseUrl, supabaseKey);
  return supabaseClient;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const {
    candidateName,
    email,
    phone,
    location,
    experience,
    linkedInUrl,
    portfolioUrl,
    coverLetter,
    resumeUrl,
    jobId,
    jobTitle,
    captchaToken,
    recaptchaToken
  } = req.body;

  const token = captchaToken || recaptchaToken;

  if (!token) {
    return res.status(400).json({ error: 'Captcha verification token is required.' });
  }

  const secretKey = process.env.HCAPTCHA_SECRET_KEY || process.env.RECAPTCHA_SECRET_KEY;
  if (!secretKey) {
    return res.status(500).json({ error: 'hCaptcha secret key is not configured on the server.' });
  }

  try {
    // 1. Verify token with hCaptcha
    const verifyRes = await fetch('https://api.hcaptcha.com/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        secret: secretKey,
        response: token,
      }),
    });

    const verifyData = await verifyRes.json();

    if (!verifyData.success) {
      return res.status(400).json({ error: 'Captcha verification failed. Please try again.' });
    }

    const supabase = getSupabaseClient();
    const applicationId = crypto.randomUUID();

    // 2. Insert application record into Supabase (pure insert without .select() to prevent RLS read restrictions)
    const { error: insertError } = await supabase
      .from('applications')
      .insert([{
        id: applicationId,
        candidate_name: candidateName || '',
        email: email || '',
        phone: phone || '',
        location: location || '',
        experience: experience || '',
        linkedin_url: linkedInUrl || '',
        portfolio_url: portfolioUrl || '',
        cover_letter: coverLetter || '',
        resume_url: resumeUrl || '',
        job_id: jobId || null
      }]);

    if (insertError) {
      throw insertError;
    }

    // 3. Dispatch Push Notification via Firebase Cloud Messaging (Isolated / Non-blocking)
    try {
      await dispatchFcmNotification({
        supabase,
        applicationId,
        candidateName,
        jobId,
        jobTitle
      });
    } catch (fcmError) {
      // Notification errors must NEVER cause an otherwise successful application submission to fail
      console.error('[FCM] Push notification dispatch failed:', fcmError.message);
    }

    return res.status(200).json({
      success: true,
      message: 'Application submitted successfully!',
      applicationId: applicationId || null
    });
  } catch (error) {
    console.error('Submit Application Serverless Error:', error);
    return res.status(500).json({ error: error.message || 'Error processing your application.' });
  }
}

/**
 * Dispatches FCM notification to all registered admin devices.
 * Prunes expired or invalid tokens automatically.
 */
async function dispatchFcmNotification({ supabase, applicationId, candidateName, jobId, jobTitle }) {
  const messaging = getFirebaseMessaging();
  if (!messaging) {
    // Missing credentials or failed initialization; already logged inside getFirebaseAdmin
    return;
  }

  // 1. Resolve Job Title if not provided
  let resolvedJobTitle = (typeof jobTitle === 'string' && jobTitle.trim().length > 0)
    ? jobTitle.trim()
    : null;

  if (!resolvedJobTitle && jobId) {
    try {
      const { data: jobRow } = await supabase
        .from('jobs')
        .select('title')
        .eq('id', jobId)
        .maybeSingle();

      if (jobRow && jobRow.title) {
        resolvedJobTitle = jobRow.title;
      }
    } catch (lookupErr) {
      // Non-fatal, fallback to default
    }
  }

  resolvedJobTitle = resolvedJobTitle || 'a job position';

  // 2. Retrieve registered admin FCM tokens from Supabase (using exact column name: fcm_token)
  const { data: tokenRows, error: tokenError } = await supabase
    .from('admin_fcm_tokens')
    .select('fcm_token');

  if (tokenError) {
    console.error('[FCM] Error querying admin_fcm_tokens:', tokenError.message);
    return;
  }

  if (!tokenRows || tokenRows.length === 0) {
    return;
  }

  // Deduplicate and filter out empty tokens
  const rawTokens = tokenRows
    .map(row => row && row.fcm_token)
    .filter(token => typeof token === 'string' && token.trim().length > 0);

  const tokens = Array.from(new Set(rawTokens));

  if (tokens.length === 0) {
    return;
  }

  // 3. Build FCM Multicast Payload
  const message = {
    notification: {
      title: 'New Job Application!',
      body: `${candidateName || 'A candidate'} applied for ${resolvedJobTitle}.`,
    },
    data: {
      applicationId: applicationId ? String(applicationId) : '',
      jobId: jobId ? String(jobId) : '',
      type: 'NEW_JOB_APPLICATION',
      candidateName: candidateName ? String(candidateName) : '',
      jobTitle: String(resolvedJobTitle),
    },
    android: {
      priority: 'high',
      notification: {
        channelId: 'admin_job_applications',
        sound: 'default',
        clickAction: 'FLUTTER_NOTIFICATION_CLICK',
      },
    },
    tokens: tokens,
  };

  // 4. Send Multicast via Firebase Messaging
  const response = await messaging.sendEachForMulticast(message);

  // 5. Safely handle expired / invalid tokens
  const invalidTokens = [];
  response.responses.forEach((resp, index) => {
    if (!resp.success && resp.error) {
      const code = resp.error.code;
      // Identify genuinely invalid or unregistered tokens
      if (
        code === 'messaging/invalid-registration-token' ||
        code === 'messaging/registration-token-not-registered'
      ) {
        invalidTokens.push(tokens[index]);
      }
    }
  });

  if (invalidTokens.length > 0) {
    const { error: pruneError } = await supabase
      .from('admin_fcm_tokens')
      .delete()
      .in('fcm_token', invalidTokens);

    if (pruneError) {
      console.error('[FCM] Error pruning invalid tokens from database:', pruneError.message);
    } else {
      console.log(`[FCM] Pruned ${invalidTokens.length} expired or invalid token(s).`);
    }
  }
}
