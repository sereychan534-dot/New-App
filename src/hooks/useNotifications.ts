import { useCallback, useEffect, useRef, useState } from 'react';
import type { EvaluatedSchedule } from '../types/moto';

export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

export function useNotifications(
  evaluatedSchedules: EvaluatedSchedule[],
  notificationsEnabledInProfile: boolean
) {
  const [permission, setPermission] = useState<NotificationPermissionState>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const notifiedIdsRef = useRef<Set<string>>(new Set());

  const requestPermission = useCallback(async (): Promise<NotificationPermissionState> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch {
      return permission;
    }
  }, [permission]);

  const sendTestAlert = useCallback(
    (title: string, body: string) => {
      if (typeof window === 'undefined' || !('Notification' in window)) return false;
      if (Notification.permission !== 'granted') return false;
      try {
        new Notification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: 'moto-care-test',
        });
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  useEffect(() => {
    if (!notificationsEnabledInProfile || permission !== 'granted') return;

    const urgentItems = evaluatedSchedules.filter(
      (item) =>
        item.schedule.notificationsActive &&
        (item.status === 'overdue' || item.status === 'due-soon')
    );

    urgentItems.forEach((item) => {
      const key = `${item.schedule.id}:${item.status}`;
      if (notifiedIdsRef.current.has(key)) return;
      notifiedIdsRef.current.add(key);

      const bikeLabel = item.bike ? `${item.bike.year} ${item.bike.make} ${item.bike.model}` : 'Motorcycle';
      const prefix = item.status === 'overdue' ? 'Service Overdue' : 'Service Due Soon';
      try {
        new Notification(`${prefix}: ${item.schedule.title}`, {
          body: `${bikeLabel} · ${item.reasonText}`,
          icon: '/pwa-192x192.png',
          tag: `moto-care-${item.schedule.id}`,
        });
      } catch {
        // Ignore browser notification restrictions inside iframes
      }
    });
  }, [evaluatedSchedules, notificationsEnabledInProfile, permission]);

  return {
    permission,
    requestPermission,
    sendTestAlert,
  };
}
