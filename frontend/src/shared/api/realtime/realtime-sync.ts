import { useEffect } from 'react';
import { API_BASE_URL } from '@/shared/config/api.config';
import { queryClient } from '@/app/providers/query-provider';

const CHANNEL_NAME = 'datacomp-realtime';

function invalidateByDomainEvent(eventName: string): void {
  switch (eventName) {
    case 'order.created':
    case 'order.paid':
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'shipping'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'inventory'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      break;
    case 'shipping.status_changed':
      queryClient.invalidateQueries({ queryKey: ['admin', 'shipping'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      break;
    case 'receipt.issued':
    case 'receipt.voided':
      queryClient.invalidateQueries({ queryKey: ['admin', 'billing'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      break;
    case 'stock.low':
    case 'inventory.updated':
      queryClient.invalidateQueries({ queryKey: ['admin', 'inventory'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'inventory-movements'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      break;
    case 'catalog.updated':
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['brands'] });
      queryClient.invalidateQueries({ queryKey: ['catalog'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'brands'] });
      break;
    case 'settings.updated':
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      break;
    default:
      queryClient.invalidateQueries();
      break;
  }
}

export function useRealtimeSync(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const streamUrl = `${API_BASE_URL.replace(/\/$/, '')}/events/stream`;
    let eventSource: EventSource | null = null;
    let channel: BroadcastChannel | null = null;

    try {
      if ('BroadcastChannel' in window) {
        channel = new BroadcastChannel(CHANNEL_NAME);
        channel.onmessage = (msg) => {
          if (msg?.data?.event) {
            invalidateByDomainEvent(String(msg.data.event));
          }
        };
      }
    } catch {
      // BroadcastChannel no disponible en este entorno
    }

    try {
      eventSource = new EventSource(streamUrl);
      eventSource.addEventListener('domain-event', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          const evName = String(parsed?.event || '');
          if (evName) {
            invalidateByDomainEvent(evName);
            channel?.postMessage({ event: evName });
          }
        } catch {
          // Ignorar payload malformado
        }
      });
    } catch {
      // EventSource no disponible (ej. test runner)
    }

    return () => {
      eventSource?.close();
      channel?.close();
    };
  }, []);
}
