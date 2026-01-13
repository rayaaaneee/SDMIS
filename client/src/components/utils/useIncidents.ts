import { useCallback, useEffect, useState, useRef } from "react";
import { Client } from "@stomp/stompjs";
import { getWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";
import type { Incident as SidebarIncident } from "../incidents-sidebar";
import { getWebSocketUrl } from "@/lib/environment";

export type IncidentPayload = {
    id?: number;
    type?: string;
    latitude?: number;
    longitude?: number;
    severity?: number;
    status?: string;
};

export const hasCoords = (i: IncidentPayload): i is IncidentPayload & { latitude: number; longitude: number } => {
    return i.latitude != null && i.longitude != null;
}

export function useIncidents() {
    const [activeIncidents, setActiveIncidents] = useState<SidebarIncident[]>([]);
    const [historyIncidents, setHistoryIncidents] = useState<SidebarIncident[]>([]);
    const isFetchingRef = useRef(false);

    const isFinished = useCallback((s?: string) => {
        const u = (s ?? "").toUpperCase();
        return u === "TERMINE" || u === "TERMINEE" || u === "DONE";
    }, []);

    // Refetch function to manually reload incidents
    const refetch = useCallback(async () => {
        if (isFetchingRef.current) return;
        isFetchingRef.current = true;

        try {
            const url = getApiUrl("/api/incidents");
            console.debug("[Incidents] refetching from:", url);

            const data = await getWithAuth<IncidentPayload[]>(url);
            const incidents = Array.isArray(data) ? data : [];

            console.debug("[Incidents] refetch count:", incidents.length);

            setActiveIncidents(
                incidents.filter((i) => !isFinished(i.status)) as SidebarIncident[]
            );
            setHistoryIncidents(
                incidents.filter((i) => isFinished(i.status)) as SidebarIncident[]
            );
        } catch (e) {
            console.error("[Incidents] Erreur refetch:", e);
        } finally {
            isFetchingRef.current = false;
        }
    }, [isFinished]);

    const applyIncidentFromServer = useCallback((payload: IncidentPayload) => {
        // Accept incidents even without coords; map rendering checks coords separately

        const isTermine = isFinished(payload.status);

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
        const controller = new AbortController();

        (async () => {
            try {
                const url = getApiUrl("/api/incidents");
                console.debug("[Incidents] fetching from:", url);

                const data = await getWithAuth<IncidentPayload[]>(url);

                if (controller.signal.aborted) return;

                console.debug("[Incidents] initial load count:", Array.isArray(data) ? data.length : 0);
                const incidents = Array.isArray(data) ? data : [];

                setActiveIncidents(
                    incidents.filter((i) => !isFinished(i.status)) as SidebarIncident[]
                );
                setHistoryIncidents(
                    incidents.filter((i) => isFinished(i.status)) as SidebarIncident[]
                );
            } catch (e) {
                if (controller.signal.aborted) return;
                console.error("[Incidents] Erreur chargement initial:", e);
            }
        })();

        return () => {
            controller.abort();
        };
    }, [isFinished]);

    // STOMP realtime
    useEffect(() => {
        const client = new Client({
            brokerURL: getWebSocketUrl(),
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
            console.error("[STOMP] Broker error", frame?.headers?.["message"], frame?.body);
        };

        client.activate();
        return () => client.deactivate();
    }, [applyIncidentFromServer]);

    return { activeIncidents, historyIncidents, refetch };
}
