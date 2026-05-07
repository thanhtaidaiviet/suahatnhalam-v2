# Cloudflare Tunnel setup (no port forwarding)
This project can be exposed to the Internet without opening inbound ports (80/443) by using **Cloudflare Tunnel**.

## What you’ll get
- `https://suahatnhalam.xyz` → your `nginx` container → frontend
- `https://api-prod.suahatnhalam.xyz` → your `nginx` container → backend

## Prerequisites
1. A Cloudflare account
2. Add `suahatnhalam.xyz` to Cloudflare
3. Change GoDaddy nameservers to the Cloudflare nameservers (Cloudflare will show you 2 nameservers)

## Steps
1. In Cloudflare dashboard → **Zero Trust** → **Access** → **Tunnels**
   - Create a tunnel (any name)
   - Choose **Docker** as connector
   - Copy the generated **token**

2. Create a `.env` file at repo root (server side) and include:
   - `CLOUDFLARE_TUNNEL_TOKEN=<paste token>`

3. Create **Public Hostnames** for the tunnel:
   - Hostname: `suahatnhalam.xyz`
     - Service: `http://nginx:80`
   - Hostname: `api-prod.suahatnhalam.xyz`
     - Service: `http://nginx:80`

4. Start services:
   - `docker compose -f docker-compose.prod.yml up -d cloudflared`

## Notes
- With Tunnel, you do **not** need NAT/port-forwarding.
- Cloudflare provides TLS at the edge automatically (HTTPS).

