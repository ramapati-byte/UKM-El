// components/notification/NotificationCenter.tsx — Modern Notification Dropdown

"use client";

import { useState, useEffect, useRef } from "react";
import { notificationService } from "../../services/announcement.service";
import type { NotificationEntity } from "../../types/announcement";

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationEntity[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const load = async () => {
    try {
      const res = await notificationService.list();
      setNotifications(res.data);
      const count = await notificationService.jumlahBelumDibaca();
      setUnreadCount(count);
    } catch {
      setNotifications([]);
    }
  };

  useEffect(() => {
    let active = true;
    notificationService
      .list()
      .then((res) => {
        if (active) {
          setNotifications(res.data);
          notificationService
            .jumlahBelumDibaca()
            .then((count) => {
              if (active) setUnreadCount(count);
            })
            .catch(() => {});
        }
      })
      .catch(() => {
        if (active) setNotifications([]);
      });

    return () => {
      active = false;
    };
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [open]);

  const handleMarkRead = async (id: string) => {
    try {
      await notificationService.tandaiDibaca(id);
      load();
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.tandaiSemuaDibaca();
      load();
    } catch {}
  };

  const typeConfig: Record<string, { icon: string; color: string }> = {
    info: { icon: "bi-info-circle-fill", color: "text-brand-deep" },
    success: { icon: "bi-check-circle-fill", color: "text-ok" },
    warning: { icon: "bi-exclamation-triangle-fill", color: "text-warn" },
    danger: { icon: "bi-x-circle-fill", color: "text-bad" },
  };

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg text-ink-2 hover:bg-surface-muted hover:text-brand-deep transition-colors focus-visible:outline-2 focus-visible:outline-brand cursor-pointer"
        aria-label="Pusat Notifikasi"
      >
        <i className="bi bi-bell text-lg" aria-hidden="true"></i>
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 bg-bad text-surface text-[10px] font-extrabold rounded-full flex items-center justify-center border-2 border-header">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[min(24rem,calc(100vw-2rem))] bg-surface border border-line rounded-xl z-50 overflow-hidden">
          <div className="p-4 bg-surface-muted border-b border-line flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-ink">
                Notifikasi
              </h3>
              {unreadCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-bad/15 text-bad border border-bad/30">
                  {unreadCount} baru
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs font-semibold text-brand-deep hover:text-brand hover:underline shrink-0 cursor-pointer"
              >
                Tandai semua dibaca
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-line custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="py-10 px-4 text-center text-xs text-ink-2">
                <span className="w-12 h-12 rounded-lg bg-surface-muted border border-line flex items-center justify-center mx-auto mb-3 text-ink-muted">
                  <i className="bi bi-bell-slash text-xl" aria-hidden="true" />
                </span>
                Tidak ada notifikasi baru
              </div>
            ) : (
              notifications.map((n) => {
                const conf = typeConfig[n.tipe] || typeConfig.info;
                return (
                  <div
                    key={n.id}
                    onClick={() => handleMarkRead(n.id)}
                    className={`p-4 cursor-pointer hover:bg-surface-muted transition-colors flex items-start gap-3 ${
                      !n.dibaca
                        ? "bg-brand-soft/50 border-l-[3px] border-l-brand"
                        : "border-l-[3px] border-l-transparent"
                    }`}
                  >
                    <i className={`bi ${conf.icon} ${conf.color} text-base mt-0.5 shrink-0`} aria-hidden="true" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-ink leading-snug">
                        {n.judul}
                      </p>
                      <p className="text-xs text-ink-2 mt-0.5 leading-relaxed">
                        {n.pesan}
                      </p>
                      <p className="text-[10px] text-ink-muted mt-1.5">
                        {n.dibuatPada}
                      </p>
                    </div>
                    {!n.dibaca && (
                      <span className="w-2 h-2 bg-brand rounded-full mt-1.5 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
