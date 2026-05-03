import {RealtimeContext} from "./RealtimeContext.tsx";
import {useContext} from "react";

export function useRealtime() {
    const realtimeContext = useContext(RealtimeContext);
    // Fail fast if the hook is used outside RealtimeProvider.
    if (!realtimeContext) throw new Error("useRealtime must be used within RealtimeProvider");
    return realtimeContext
}