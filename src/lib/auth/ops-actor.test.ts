import { describe, expect, it } from "vitest"
import { OPS_STAFF_ACTOR } from "./ops-actor"

describe("interim supplier operations attribution", () => {
  it("uses a fixed non-personal actor marker for the shared-key gate", () => {
    expect(OPS_STAFF_ACTOR).toBe("staff:ops")
  })
})
