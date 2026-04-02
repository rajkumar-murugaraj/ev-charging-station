import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { SessionProgressUpdate } from '../types/session';

export function useSessionProgress(sessionId: number | undefined) {
  const [progress, setProgress] = useState<SessionProgressUpdate | null>(null);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';
    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        client.subscribe(`/topic/session/${sessionId}/progress`, (message) => {
          try {
            const update: SessionProgressUpdate = JSON.parse(message.body);
            setProgress(update);
          } catch { /* ignore parse errors */ }
        });
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
    };
  }, [sessionId]);

  return progress;
}
