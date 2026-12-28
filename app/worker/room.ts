import { DurableObject } from "cloudflare:workers";

// Wrangler needs this export for the ROOMS binding. Room logic starts on Day 2.
export class RelayRoom extends DurableObject {}
