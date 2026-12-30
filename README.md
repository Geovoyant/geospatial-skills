# Geovoyant Geospatial Skills

Official [Agent Skills](https://agentskills.io) for [Geovoyant](https://geovoyant.com) — US parcel lookup, site profiling, hazards, travel times, property records, and site screening over hosted MCP and REST.

## Install

```bash
npx skills add Geovoyant/geospatial-skills
```

Or with the GitHub CLI:

```bash
gh skill install Geovoyant/geospatial-skills use-geovoyant
```

Or directly via the [Agent Skills Discovery](https://geovoyant.com/.well-known/agent-skills/index.json) index:

```bash
npx skills add geovoyant.com
```

Install `use-geovoyant` for connection, authentication, tool discovery and everyday lookups. Pick a specialist for a specific decision. Each specialist works independently and includes the minimum connection instructions.

To install only the solar workflow, run `npx skills add Geovoyant/geospatial-skills --skill solar-site-selection`.

## Available Skills

| Skill | Description |
| --- | --- |
| [`use-geovoyant`](skills/use-geovoyant/SKILL.md) | Look up US parcels, check coverage, profile sites, compare travel times, read permits, sales and other property records, and run parcel searches or site screening with Geovoyant's public REST API and hosted MCP server. |
| [data-center-site-selection](skills/data-center-site-selection/SKILL.md) | Screen US land for a data center against power demand, acreage and access requirements. |
| [solar-site-selection](skills/solar-site-selection/SKILL.md) | Evaluate land for a solar farm and check published feeder hosting capacity. |
| [industrial-site-selection](skills/industrial-site-selection/SKILL.md) | Shortlist warehouse and industrial parcels by acreage, transport access and utility needs. |
| [parcel-due-diligence](skills/parcel-due-diligence/SKILL.md) | Investigate a US parcel, its permit history, recorded use and site constraints. |
| [flood-risk](skills/flood-risk/SKILL.md) | Check mapped flood risk, coverage gaps and wetland indicators for a site or parcel. |
| [grid-infrastructure](skills/grid-infrastructure/SKILL.md) | Compare grid connections, published hosting capacity and regional power flows for a proposed site. |
| [real-estate-underwriting](skills/real-estate-underwriting/SKILL.md) | Compare recorded property sales, parcel characteristics and lender evidence for an underwriting review. |
| [market-expansion](skills/market-expansion/SKILL.md) | Compare trade areas using travel times, competing establishments and demographic coverage. |

## Connecting Your Agent

- **Agent authentication overview:** [geovoyant.com/agent-auth](https://geovoyant.com/agent-auth)
- **Hosted MCP (Streamable HTTP):** `https://mcp.geovoyant.com/mcp`
- **Autonomous agent sign-up (`auth.md`):** `https://mcp.geovoyant.com/auth.md` (self-register anonymously for free lookups, then send a human one claim link to upgrade)
- **OAuth 2.1 Protected Resource Metadata:** `https://mcp.geovoyant.com/.well-known/oauth-protected-resource/mcp`
- **MCP Server Card (SEP-2127):** `https://mcp.geovoyant.com/mcp/server-card` (`com.geovoyant/mcp`)
- **REST OpenAPI contract:** `https://api.geovoyant.com/v1/openapi.json`
- **Developer documentation:** [docs.geovoyant.com/mcp](https://docs.geovoyant.com/mcp)

## Check the skills

Edit the skill documents here. The website, Assistant and MCP use a reviewed snapshot of this repository. Changes reach those surfaces with the next application release that imports them.

Run `node --test evals/skills.test.mjs` to check discovery metadata, operation order and required cautions. The Geovoyant app separately tests live tool selection against synthetic observations.

## License

MIT — see [LICENSE](LICENSE). The license applies to the skill instructions in this repository; data returned by Geovoyant's API and MCP endpoints is governed by [Geovoyant's Terms of Service](https://geovoyant.com/terms).
