import { useCallback, useEffect, useState } from "react";
import { Client } from "@stomp/stompjs";
import type { Incident as SidebarIncident } from "../incidents-sidebar";

type IncidentPayload = {
    id?: number;
    type?: string;
    latitude?: number;
    longitude?: number;
    gravite?: number;
    statut?: string;
};

export const hasCoords = (i: IncidentPayload): i is IncidentPayload & { latitude: number; longitude: number } => {
    return i.latitude != null && i.longitude != null;
}

export function useIncidents() {
    const [activeIncidents, setActiveIncidents] = useState<SidebarIncident[]>([]);
    const [historyIncidents, setHistoryIncidents] = useState<SidebarIncident[]>([]);

    const isFinished = useCallback((s?: string) => {
        const u = (s ?? "").toUpperCase();
        return u === "TERMINE" || u === "TERMINEE" || u === "DONE";
    }, []);

    const applyIncidentFromServer = useCallback((payload: IncidentPayload) => {
        // Accept incidents even without coords; map rendering checks coords separately

        const isTermine = isFinished(payload.statut);

        setActiveIncidents((prev) => {
            const next = [...prev];

            if (!payload.id) {
                // No id -> can’t upsert reliably
                if (isTermine) return next;
                return [...next, payload as SidebarIncident];
            }

            const idx = next.findIndex((x) => x.id === payload.id);

            if (isTermine) {
                if (idx !== -1) next.splice(idx, 1);
                return next;
            }

            if (idx === -1) next.push(payload as SidebarIncident);
            else next[idx] = { ...next[idx], ...(payload as SidebarIncident) };

            return next;
        });

        if (isTermine) {
            setHistoryIncidents((prev) => {
                if (!payload.id) return [...prev, payload as SidebarIncident];

                const idx = prev.findIndex((x) => x.id === payload.id);
                if (idx === -1) return [...prev, payload as SidebarIncident];

                const copy = [...prev];
                copy[idx] = { ...copy[idx], ...(payload as SidebarIncident) };
                return copy;
            });
        }
    }, [isFinished]);

    // Initial load
    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const res = await fetch("http://localhost:8081/api/incidents");
                if (!res.ok) return;

                const data: IncidentPayload[] = await res.json();
                console.debug("[Incidents] initial load count:", Array.isArray(data) ? data.length : 0);
                const withCoords = Array.isArray(data) ? data : [];

                if (cancelled) return;

                setActiveIncidents(
                    withCoords.filter((i) => !isFinished(i.statut)) as SidebarIncident[]
                );
                setHistoryIncidents(
                    withCoords.filter((i) => isFinished(i.statut)) as SidebarIncident[]
                );
            } catch (e) {
                console.error("Erreur réseau chargement incidents initiaux", e);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [isFinished]);

    // STOMP realtime
    useEffect(() => {
        const client = new Client({
            brokerURL: "ws://localhost:8081/ws",
            reconnectDelay: 5000,
            debug: (str: string) => console.debug("[STOMP]", str),
        });

        client.onConnect = () => {
            client.subscribe("/topic/incidents", (msg) => {
                try {
                    applyIncidentFromServer(JSON.parse(msg.body));
                } catch (e) {
                    console.error("Failed parsing incident message", e);
                }
            });
        };

        client.onStompError = (frame) => {
            console.error("[STOMP] Broker error", frame.headers["message"], frame.body);
        };

        client.activate();
        return () => client.deactivate();
    }, [applyIncidentFromServer]);

    return { activeIncidents, historyIncidents };
}
