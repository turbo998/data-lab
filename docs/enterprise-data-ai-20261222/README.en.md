# Enterprise Data+AI architecture selection · 2026-12-22

> Public official sources plus explicitly synthetic costs. No cloud performance tests. Each guide answers one enterprise architecture decision.

[中文](README.md) · [H5](index.en.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [Retail analytics FAQ: why do two $100 orders become $300 after joining campaign touches?](../retail-order-grain-fanout-selection-faq.en.md) | A valid join, compiled query, key declaration or Ontology relationship does not certify correct money; overlapping campaign memberships are not additive. |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261222\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
