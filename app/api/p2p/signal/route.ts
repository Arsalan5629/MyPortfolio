 
















import { NextResponse } from 'next/server';
import type { SignalEnvelope, ChannelPresence } from '@/lib/p2p/types';
import { getSignalingStore } from '@/lib/p2p/signalingStore';

 
const HOST_ONLINE_TTL_MS = 75_000;  
const HOST_AWAY_TTL_MS = 240_000;  

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, channelId } = body;

    if (!channelId || typeof channelId !== 'string') {
      return NextResponse.json({ error: 'Missing or invalid channelId' }, { status: 400 });
    }

    const store = getSignalingStore();

     
    if (action === 'verify-host') {
      const configuredSecret = process.env.P2P_HOST_SECRET?.trim();
      const configuredEmail = process.env.P2P_HOST_EMAIL?.trim();
      const { email, secretKey } = body;

       
      if (configuredEmail) {
        if (!email || typeof email !== 'string' || email.trim().toLowerCase() !== configuredEmail.toLowerCase()) {
          return NextResponse.json({ error: 'Invalid email address.' }, { status: 401 });
        }
      }

       
      if (configuredSecret) {
        if (!secretKey || typeof secretKey !== 'string' || secretKey.trim() !== configuredSecret) {
          return NextResponse.json({ error: 'Invalid secret key or passphrase.' }, { status: 401 });
        }
      }

      return NextResponse.json({ ok: true, protected: !!configuredSecret });
    }

     
    if (action === 'host-heartbeat') {
      const configuredSecret = process.env.P2P_HOST_SECRET;
      if (configuredSecret) {
        const { secretKey } = body;
        if (!secretKey || typeof secretKey !== 'string' || secretKey.trim() !== configuredSecret.trim()) {
          return NextResponse.json({ error: 'Unauthorized heartbeat' }, { status: 401 });
        }
      }
      await store.recordHostHeartbeat(channelId, Date.now());
      return NextResponse.json({ ok: true, status: 'online', backend: store.backend });
    }

    if (action === 'get-presence') {
      const lastSeen = await store.getHostLastSeen(channelId);
      const now = Date.now();
      const diff = now - lastSeen;

      let status: 'online' | 'away' | 'offline' = 'offline';
      if (lastSeen > 0 && diff < HOST_ONLINE_TTL_MS) {
        status = 'online';
      } else if (lastSeen > 0 && diff < HOST_AWAY_TTL_MS) {
        status = 'away';
      }

      const presence: ChannelPresence = {
        channelId,
        hostOnline: status === 'online',
        lastSeenHost: lastSeen,
        activeVisitors: 0,
      };

      return NextResponse.json({ presence, status, backend: store.backend });
    }

     
    if (action === 'send-signal') {
      const signal: SignalEnvelope = {
        id: Math.random().toString(36).slice(2) + Date.now().toString(36),
        channelId,
        from: body.from,
        to: body.to,
        type: body.type,
        payload: body.payload,
        timestamp: Date.now(),
      };

      await store.pushSignal(channelId, signal);
      return NextResponse.json({ ok: true, signalId: signal.id, backend: store.backend });
    }

     
    if (action === 'poll-signals') {
      const { role, clientId, since } = body;
      const sinceTs = typeof since === 'number' ? since : 0;

      const matched = await store.pollSignals(channelId, role, clientId, sinceTs);
      return NextResponse.json({ signals: matched, serverTime: Date.now(), backend: store.backend });
    }

     
    if (action === 'ping-host') {
      const webhookUrl = process.env.P2P_ALERT_WEBHOOK_URL;
      if (webhookUrl) {
        try {
          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: `🔔 Arsalan Abro's portfolio: A visitor is waiting for direct chat!`,
              channelId,
              timestamp: new Date().toISOString(),
            }),
          });
          return NextResponse.json({ ok: true, alerted: true });
        } catch (err) {
          console.error('Failed to trigger P2P alert webhook', err);
        }
      }
      return NextResponse.json({ ok: true, alerted: false, note: 'No webhook configured or dispatched' });
    }

    return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: 'Internal signaling error', detail: String(err) }, { status: 500 });
  }
}
