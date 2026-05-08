# 🔧 CORS Production Fix - Complete Guide

## Problem Analysis

CORS errors on production are likely caused by:

1. **Wrong API URL in frontend** - Frontend using full API domain instead of same-origin `/api`
2. **Incorrect CORS_ORIGIN env** - API URL listed instead of only frontend domain
3. **Missing headers/credentials** - Improper CORS configuration
4. **Nginx proxy issues** - Improper header forwarding

## ✅ Solution

### Step 1: Backend CORS Configuration (✓ DONE)

The backend `main.ts` has been updated to:
- Add proper CORS origin validator function
- Log blocked CORS requests for debugging
- Include all necessary headers: `Content-Type`, `Authorization`, `Accept`, `Origin`
- Set proper cache timeout (24 hours)

### Step 2: Update Frontend API URL Strategy

**Option A: Use Same-Origin (RECOMMENDED for Nginx proxy setup)**

Since your nginx proxies `/api/*` to backend, use relative URLs:

```typescript
// frontend/lib/api/client.ts - Already configured correctly
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
    withCredentials: true,
  });
  // ... rest of code
};
```

Set `NEXT_PUBLIC_API_URL=/api` in docker-compose when building frontend:

```yaml
frontend:
  build:
    context: ./frontend
    args:
      NEXT_PUBLIC_API_URL: /api
      NEXT_PUBLIC_CDN_URL: https://pub-xxx.r2.dev
```

**Option B: Use Full API Domain with CORS**

If you want to keep using `https://api-prod.suahatnhalam.xyz`:
- Ensure it's the ONLY entry in `CORS_ORIGIN`
- Add www subdomain if needed

### Step 3: Update Backend .env (✓ DONE)

```env
# CORS Origins: ONLY frontend domains (NOT API domain when using nginx proxy)
CORS_ORIGIN=https://suahatnhalam.xyz,https://www.suahatnhalam.xyz,http://localhost:3000,http://localhost:3300,http://localhost:5173
```

### Step 4: Update docker-compose.prod.yml

Update the frontend service build args:

```yaml
frontend:
  build:
    context: ./frontend
    dockerfile: Dockerfile.prod
    args:
      NEXT_PUBLIC_API_URL: /api
      NEXT_PUBLIC_CDN_URL: https://pub-80f363568dc644c4ab21965e90acf1e3.r2.dev
      NEXT_PUBLIC_CDN_TYPE: r2
  image: ecommerce-frontend:prod
  container_name: ecommerce-frontend
  restart: unless-stopped
  expose:
    - "3000"
  ports: []
  environment:
    NODE_ENV: production
  networks:
    - ecommerce-network
  depends_on:
    - backend
```

### Step 5: Update docker-compose.yml (Local Dev)

```yaml
frontend:
  build:
    context: ./frontend
    args:
      NEXT_PUBLIC_API_URL: http://localhost:3001
      NEXT_PUBLIC_CDN_URL: http://localhost:3001
      NEXT_PUBLIC_CDN_TYPE: local
  environment:
    NODE_ENV: development
  ports:
    - "3000:3000"
  depends_on:
    - backend
```

### Step 6: Update Nginx Configuration (Optional - Advanced)

For better security, configure nginx to add CORS headers explicitly:

```nginx
server {
    listen 80;
    server_name _;
    resolver 127.0.0.11 valid=10s ipv6=off;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    # API proxy - handle CORS preflight
    location ~ ^/(api|auth)(/|$) {
        set $backend_upstream http://backend:3001;
        
        # Handle CORS preflight
        if ($request_method = 'OPTIONS') {
            add_header 'Access-Control-Allow-Origin' '$http_origin' always;
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
            add_header 'Access-Control-Allow-Headers' 'DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range,Authorization' always;
            add_header 'Access-Control-Max-Age' '86400' always;
            add_header 'Content-Length' '0' always;
            add_header 'Content-Type' 'text/plain; charset=utf-8' always;
            return 204;
        }
        
        proxy_pass $backend_upstream;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $server_name;
        proxy_set_header X-Forwarded-Port $server_port;
        
        # Allow credentials
        proxy_set_header Cookie $http_cookie;
    }

    location / {
        set $frontend_upstream http://frontend:3000;
        proxy_pass $frontend_upstream;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 🚀 Deployment Steps

1. **Update backend/.env:**
   ```bash
   CORS_ORIGIN=https://suahatnhalam.xyz,https://www.suahatnhalam.xyz
   ```

2. **Update docker-compose.prod.yml** with correct build args

3. **Rebuild and deploy:**
   ```bash
   docker-compose -f docker-compose.prod.yml build
   docker-compose -f docker-compose.prod.yml up -d
   ```

4. **Verify CORS works:**
   ```bash
   # Test preflight request
   curl -X OPTIONS https://suahatnhalam.xyz/api/products \
     -H "Origin: https://suahatnhalam.xyz" \
     -H "Access-Control-Request-Method: GET" \
     -v
   
   # Test actual request
   curl -X GET https://suahatnhalam.xyz/api/products \
     -H "Origin: https://suahatnhalam.xyz" \
     -v
   ```

## 🔍 Debugging CORS Issues

### Check Backend Logs:
```bash
docker logs ecommerce-backend | grep -i cors
```

### Browser Console:
- Open DevTools → Network tab
- Look for failed requests with CORS error
- Check response headers for `Access-Control-Allow-*`

### Check Current CORS Headers:
```bash
curl -X OPTIONS https://your-api.com/api/products \
  -H "Origin: https://your-domain.com" \
  -H "Access-Control-Request-Method: GET" \
  -i
```

### Common Issues & Solutions:

| Issue | Cause | Solution |
|-------|-------|----------|
| `No 'Access-Control-Allow-Origin' header` | Origin not in whitelist | Add to CORS_ORIGIN env |
| `credentials mode is 'include' but...` | Origin is `*` with credentials | Use specific origins, not `*` |
| `CORS policy: response has 'null'` | Request from file:// or data: | Use proper domain |
| `CORS policy: Request header forbidden` | Missing in allowedHeaders | Add header to CORS config |

## 📋 Quick Checklist

- [ ] Backend main.ts updated with validator function
- [ ] backend/.env CORS_ORIGIN updated (remove API URL, add www subdomain)
- [ ] docker-compose.prod.yml frontend build args set to `/api`
- [ ] docker-compose.yml dev config updated
- [ ] Frontend nginx config updated (optional)
- [ ] Test locally: `npm run dev`
- [ ] Rebuild Docker images
- [ ] Deploy and test in production

## 🧪 Test After Deployment

```bash
# From your frontend domain
fetch('/api/products', {
  credentials: 'include',
  headers: {
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.then(console.log)
.catch(console.error)
```

---

**Issue still persists?** Check:
1. DNS propagation (use `nslookup` or `dig`)
2. SSL certificate validity
3. Docker container health: `docker ps`
4. Backend logs: `docker logs -f ecommerce-backend`
5. Nginx logs: `docker logs -f nginx`
