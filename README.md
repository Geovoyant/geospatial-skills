# Geovoyant Agent Skills

Official [Agent Skills](https://agentskills.io) for [Geovoyant](https://geovoyant.com) — US parcel lookup, site profiling, hazards, travel times, property records, and site screening over hosted MCP and REST.

## Install

```bash
npx skills add Geovoyant/skills
```

Or with the GitHub CLI:

```bash
gh skill install Geovoyant/skills use-geovoyant
```

Or directly via the [Agent Skills Discovery](https://geovoyant.com/.well-known/agent-skills/index.json) index:

```bash
npx skills add geovoyant.com
```

## Available Skills

| Skill | Description |
| --- | --- |
| [`use-geovoyant`](skills/use-geovoyant/SKILL.md) | Look up US parcels, check coverage, profile sites, compare travel times, read permits, sales and other property records, and run parcel searches or site screening with Geovoyant's public REST API and hosted MCP server. |

## Connecting Your Agent

- **Agent authentication overview:** [geovoyant.com/agent-auth](https://geovoyant.com/agent-auth)
- **Hosted MCP (Streamable HTTP):** `https://mcp.geovoyant.com/mcp`
- **Autonomous agent sign-up (`auth.md`):** `https://mcp.geovoyant.com/auth.md` (self-register anonymously for free lookups, then send a human one claim link to upgrade)
- **OAuth 2.1 Protected Resource Metadata:** `https://mcp.geovoyant.com/.well-known/oauth-protected-resource/mcp`
- **MCP Server Card (SEP-2127):** `https://mcp.geovoyant.com/mcp/server-card` (`com.geovoyant/mcp`)
- **REST OpenAPI contract:** `https://api.geovoyant.com/v1/openapi.json`
- **Developer documentation:** [docs.geovoyant.com/mcp](https://docs.geovoyant.com/mcp)

## License

MIT — see [LICENSE](LICENSE). The license applies to the skill instructions in this repository; data returned by Geovoyant's API and MCP endpoints is governed by [Geovoyant's Terms of Service](https://geovoyant.com/terms).
