import { DEFAULT_WARMUP_STEPS, type Channel, type ChannelSettings } from "../../src/web/channels/channels-model";

export const DEFAULT_SETTINGS: ChannelSettings = {
  daily_new_conversation_cap: 20, reply_first: true, pause_min_seconds: 3, pause_max_seconds: 12, hourly_send_cap: 30, daily_send_cap: 150,
  warmup_steps: [...DEFAULT_WARMUP_STEPS], send_window_start_hour: 8, send_window_end_hour: 20, timezone: 'Africa/Douala', emergency_stop: false,
};
export const fakeChannel = (o: Partial<Channel> & { id: string; name: string }): Channel => ({
  kind: 'whatsapp', owner_kind: 'network', provider_slug: null, status: 'connected', state: 'connected', enabled: true, address_hint: '…8975', has_address: true,
  last_connected_at: '2026-11-27T08:12:00Z', created_at: '2026-11-20T09:00:00Z', adapter_available: true, connectable: true, ...o,
});
