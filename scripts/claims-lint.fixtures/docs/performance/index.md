---
title: Performance
---

# Performance

Block processing p99 was 51 ms on the reference machine.

Block processing p99 was 51 ms ([source](https://example.com/run/1)).

Throughput reached 1,234 MGas/s.
The run is described in facts: PERF-0001.

<Bench id="PERF-0002" value="2.5x" unit="speed-up" />

<Bench
  id="PERF-0003"
  note="45% lower"
/>

| Metric | Value |
| ------ | ----- |
| p99    | 12 ms |

| Metric | Value                              |
| ------ | ---------------------------------- |
| p99    | [12 ms](https://example.com/run/2) |

```bash
sleep 5ms # code blocks are not checked for numbers
```

Reth does not appear on this page, and Geth-compatible tracers are fine.
