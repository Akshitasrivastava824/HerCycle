

---

## 9. Saare Exact EC2 Commands (Step-by-Step)

### 1. Server Update, Java, PostgreSQL & Nginx Install
```bash
sudo apt update && sudo apt install -y openjdk-17-jre-headless postgresql postgresql-contrib nginx
```N

### 2. Extra RAM (1.5 GB Swapfile) Banana
```bash
sudo fallocate -l 1500M /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### 3. PostgreSQL Password & Database Banana
```bash
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD '70523';"
sudo -u postgres psql -c "CREATE DATABASE hercycle_db;"
```

### 4. GitHub se Code Lana & Tables Banana
```bash
git clone https://github.com/Akshitasrivastava824/HerCycle.git
sudo -u postgres psql -d hercycle_db -f HerCycle/database/hercycle_schema.sql
sudo -u postgres psql -d hercycle_db -c "\dt"
```

### 5. Backend Build & Background Mein Run Karna
```bash
cd ~/HerCycle/backend
mvn package -DskipTests
nohup java -Xmx512m -jar target/hercycle-backend-1.0.0.jar > ~/hercycle.log 2>&1 &
```

### 6. Backend & Firewall Check Karna
```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080/swagger-ui/index.html
sudo ufw status
```

### 7. Free HTTPS (Certbot + Nginx) Lagana
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d hercycle.65.0.139.241.sslip.io --non-interactive --agree-tos -m akshitasrivastava@gmail.com --redirect
```

### 8. Phone App (CORS) & HTTPS Redirect Fix Karna
```bash
cd ~/HerCycle/backend
sed -i 's|http://localhost:5173,http://localhost:3000|http://localhost:5173,http://localhost:3000,https://localhost,capacitor://localhost|g' src/main/resources/application.properties
sed -i 's|FRONTEND_URL:http://localhost:5173|FRONTEND_URL:https://hercycle.65.0.139.241.sslip.io|g' src/main/resources/application.properties
echo "server.forward-headers-strategy=framework" >> src/main/resources/application.properties
mvn package -DskipTests
pkill -f hercycle-backend
nohup java -Xmx512m -jar target/hercycle-backend-1.0.0.jar > ~/hercycle.log 2>&1 &
```

### 9. Node.js Install & Frontend EC2 Par Build Karna
```bash
sudo apt install -y nodejs npm
cd ~/HerCycle/frontend
npm install
echo "VITE_API_BASE_URL=https://hercycle.65.0.139.241.sslip.io/api" > .env.production
sed -i 's|http://\${window.location.hostname}:8080/oauth2/authorization/google|https://hercycle.65.0.139.241.sslip.io/oauth2/authorization/google|g' src/pages/LoginPage.jsx src/pages/RegisterPage.jsx
npm run build
```

### 10. Final Nginx Setup (Frontend + Backend + Google OAuth)
```bash
sudo tee /etc/nginx/sites-available/hercycle > /dev/null << 'EOF'
server {
    listen 80;
    server_name hercycle.65.0.139.241.sslip.io;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name hercycle.65.0.139.241.sslip.io;

    ssl_certificate /etc/letsencrypt/live/hercycle.65.0.139.241.sslip.io/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/hercycle.65.0.139.241.sslip.io/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    root /home/ubuntu/HerCycle/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~ ^/(api|oauth2/authorization|login/oauth2|swagger-ui|v3/api-docs) {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF
sudo nginx -t && sudo systemctl restart nginx
```

### 11. Ports & Live Site Check Karna
```bash
sudo ss -tlnp | grep -E '80|443|8080'
curl -s -o /dev/null -w "%{http_code}\n" https://hercycle.65.0.139.241.sslip.io
```
