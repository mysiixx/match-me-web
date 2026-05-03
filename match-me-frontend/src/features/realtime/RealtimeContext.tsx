import {createContext} from "react";
import type {realtimeContextType} from "./realtimeTypes.ts";

export const RealtimeContext = createContext<realtimeContextType | null>(null);