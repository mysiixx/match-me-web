import {createContext} from "react";
import type {RealtimeContextType} from "./realtimeTypes.ts";

export const RealtimeContext = createContext<RealtimeContextType | null>(null);