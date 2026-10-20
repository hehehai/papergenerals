/**
 * `cloudflare:workers` for unit tests (aliased in vitest.config.ts): just
 * enough of DurableObject for GameRoom / PlayerRooms to run in Node.
 */
export class DurableObject<E = unknown> {
  constructor(
    protected ctx: DurableObjectState,
    protected env: E
  ) {}
}
