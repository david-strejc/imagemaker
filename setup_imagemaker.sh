#!/bin/bash

# Exit on any error
set -e

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo "Please run as root"
    exit 1
fi

# Create imagemaker user
useradd -m -s /bin/bash imagemaker

# Create application directory
mkdir -p /opt/imagemaker
cp app.py /opt/imagemaker/
chown -R imagemaker:imagemaker /opt/imagemaker

# Create systemd service file
cat > /etc/systemd/system/imagemaker.service << 'EOL'
[Unit]
Description=Image Maker Flask Application
After=network.target

[Service]
User=imagemaker
WorkingDirectory=/opt/imagemaker
Environment="PATH=/usr/local/bin"
ExecStart=/usr/local/bin/flask run --host=127.0.0.1 --port=35353
Restart=always

[Install]
WantedBy=multi-user.target
EOL

# Create nginx site configuration
cat > /etc/nginx/sites-available/images.apertia.ai << 'EOL'
server {
    listen 443 ssl;
    server_name images.apertia.ai;

    # SSL configuration
    ssl_certificate /etc/letsencrypt/live/images.apertia.ai/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/images.apertia.ai/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # Basic authentication configuration
    auth_basic "Restricted Access";
    auth_basic_user_file /etc/nginx/.htpasswd-images;

    location / {
        proxy_pass http://localhost:35353;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;

        # Add these headers for better proxy handling
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOL

# Create symbolic link to enable the site
ln -sf /etc/nginx/sites-available/images.apertia.ai /etc/nginx/sites-enabled/

# Reload systemd and start services
systemctl daemon-reload
systemctl enable imagemaker
systemctl start imagemaker
systemctl reload nginx

echo "Setup completed successfully!"
