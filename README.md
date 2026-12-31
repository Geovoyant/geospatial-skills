# Geospatial Skills

These geospatial skills are provided by [Geovoyant](https://geovoyant.com) to help AI agents evaluate US parcels, compare sites, and assess risk.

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

Each specialist is a step-by-step procedure. It confirms the request, starts with free checks, asks before spending credits, and ends with the sources, assumptions and gaps behind the answer.

### Find and rank sites

| Skill | What it helps you do |
| --- | --- |
| [parcel-search](skills/parcel-search/SKILL.md) | Find parcels by size, use, zoning or flood limits inside a boundary or a walk, bike or drive time. |
| [residential-site-selection](skills/residential-site-selection/SKILL.md) | Find land for homes or apartments and estimate how many units could fit. |
| [data-center-site-selection](skills/data-center-site-selection/SKILL.md) | Screen land for a data center, then get the utility questions that decide the site. |
| [solar-site-selection](skills/solar-site-selection/SKILL.md) | Turn gross acreage into usable acreage and a MW range, and check grid access. |
| [industrial-site-selection](skills/industrial-site-selection/SKILL.md) | Shortlist warehouse and manufacturing parcels by fit, zoning and access. |
| [market-expansion](skills/market-expansion/SKILL.md) | Compare trade areas using travel times, demographics and the competitors that are covered. |

### Investigate a property

| Skill | What it helps you do |
| --- | --- |
| [parcel-due-diligence](skills/parcel-due-diligence/SKILL.md) | Review one parcel across land records, zoning, permits and constraints before an offer. |
| [zoning-feasibility](skills/zoning-feasibility/SKILL.md) | Test a building program against mapped zoning, height limits and site constraints. |
| [real-estate-underwriting](skills/real-estate-underwriting/SKILL.md) | Build a comparable-sales file with the rules and exclusions shown. |
| [incentive-screening](skills/incentive-screening/SKILL.md) | Check federal place-based programs and match each list to the project's dates. |

### Assess risk and infrastructure

| Skill | What it helps you do |
| --- | --- |
| [flood-risk](skills/flood-risk/SKILL.md) | Check FEMA flood zones and wetlands, with unmapped areas kept separate from clear ones. |
| [hazard-screening](skills/hazard-screening/SKILL.md) | Compare sites across flood, wildfire, earthquake, storm and other natural hazards. |
| [environmental-screening](skills/environmental-screening/SKILL.md) | Scope a Phase I assessment from mapped contamination, wetland and habitat records. |
| [grid-infrastructure](skills/grid-infrastructure/SKILL.md) | Sort nearby assets, published capacity and utility-confirmed limits for a load or generator. |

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

Run `node --test evals/skills.test.mjs` to check discovery metadata, operation order, required cautions and API names. After an API change, run `node evals/refresh-catalog.mjs` with a `GEOVOYANT_API_KEY` to update the list of names. The Geovoyant app separately tests live tool selection against synthetic observations.

## License

MIT — see [LICENSE](LICENSE). The license applies to the skill instructions in this repository; data returned by Geovoyant's API and MCP endpoints is governed by [Geovoyant's Terms of Service](https://geovoyant.com/terms).
