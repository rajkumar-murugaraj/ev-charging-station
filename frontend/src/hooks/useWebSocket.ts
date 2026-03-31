import { useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { SlotResponse } from '../types';

export function useSlotUpdates(stationId: number | undefined, onUpdate: (slot: SlotResponse) => void) {
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    if (!stationId) return;

    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';
    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        client.subscribe(`/topic/station/${stationId}/availability`, (message) => {
          try {
            const slot: SlotResponse = JSON.parse(message.body);
            onUpdate(slot);
          } catch { /* ignore parse errors */ }
        });
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
    };
  }, [stationId, onUpdate]);
}
