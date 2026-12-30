# Geospatial Skills

These geospatial skills are provided by [GeoVoyant](https://geovoyant.com) to help AI agents evaluate US parcels, compare sites, and assess risk.

![Illustrated map of a river valley with highlighted land parcels between a city and wooded hills](assets/river-valley.webp)

## Get started

Choose one or more [Agent Skills](https://agentskills.io) with the skills CLI.

```bash
npx skills add Geovoyant/geospatial-skills
```

Start with [`use-geovoyant`](skills/use-geovoyant/SKILL.md) for authentication, tool discovery, and everyday lookups. If you already have a task in mind, install a specialist directly. Each works on its own.

```bash
npx skills add Geovoyant/geospatial-skills --skill flood-risk
```

Give your agent two parcel IDs and try this question.

> Compare these two parcels for flood risk. Which one can you confirm lies outside the mapped floodplain? Cite the map dates and flag any gaps in coverage.

## Choose a specialist

| Skill | What it helps you do |
| --- | --- |
| [data-center-site-selection](skills/data-center-site-selection/SKILL.md) | Screen US land for a data center against power demand, acreage and access requirements. |
| [solar-site-selection](skills/solar-site-selection/SKILL.md) | Evaluate land for a solar farm and check published feeder hosting capacity. |
| [industrial-site-selection](skills/industrial-site-selection/SKILL.md) | Shortlist warehouse and industrial parcels by acreage, transport access and utility needs. |
| [parcel-due-diligence](skills/parcel-due-diligence/SKILL.md) | Investigate a US parcel, its permit history, recorded use and site constraints. |
| [flood-risk](skills/flood-risk/SKILL.md) | Check mapped flood risk, coverage gaps and wetland indicators for a site or parcel. |
| [grid-infrastructure](skills/grid-infrastructure/SKILL.md) | Compare grid connections, published hosting capacity and regional power flows for a proposed site. |
| [real-estate-underwriting](skills/real-estate-underwriting/SKILL.md) | Compare recorded property sales, parcel characteristics and lender evidence for an underwriting review. |
| [market-expansion](skills/market-expansion/SKILL.md) | Compare trade areas using travel times, competing establishments and demographic coverage. |

## Connect your agent

Use the [hosted MCP server](https://mcp.geovoyant.com/mcp) or the [REST API](https://api.geovoyant.com/v1/openapi.json). Follow the [authentication guide](https://geovoyant.com/agent-auth) to connect. Check the cost and get approval before running a paid operation.

<details>
<summary>Other installation options and developer resources</summary>

Install the core skill with the GitHub CLI or use the [Agent Skills discovery index](https://geovoyant.com/.well-known/agent-skills/index.json).

```bash
gh skill install Geovoyant/geospatial-skills use-geovoyant
```

```bash
npx skills add geovoyant.com
```

- **Autonomous agent sign-up (`auth.md`):** `https://mcp.geovoyant.com/auth.md` (self-register anonymously for free lookups, then send a human one claim link to upgrade)
- **OAuth 2.1 Protected Resource Metadata:** `https://mcp.geovoyant.com/.well-known/oauth-protected-resource/mcp`
- **MCP Server Card (SEP-2127):** `https://mcp.geovoyant.com/mcp/server-card` (`com.geovoyant/mcp`)
- **Developer documentation:** [docs.geovoyant.com/mcp](https://docs.geovoyant.com/mcp)

</details>

## Check the skills

Edit the skill documents here. The website, Assistant and MCP use a reviewed snapshot of this repository. Changes reach those surfaces with the next application release that imports them.

Run `node --test evals/skills.test.mjs` to check discovery metadata, operation order and required cautions. The Geovoyant app separately tests live tool selection against synthetic observations.

## License

MIT — see [LICENSE](LICENSE). The license applies to the skill instructions in this repository; data returned by Geovoyant's API and MCP endpoints is governed by [Geovoyant's Terms of Service](https://geovoyant.com/terms).
