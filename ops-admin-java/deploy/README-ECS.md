# ECS Deploy

Files to upload:

- `app.jar` -> `/root/MiniProgramManager/ops-admin-java/app.jar`
- `application-ecs.yml` -> `/root/MiniProgramManager/ops-admin-java/application.yml`
- `ops-admin-web/dist/*` -> `/root/MiniProgramManager/ops-admin-web/dist/`
- `miniprogram-manager.service` -> `/etc/systemd/system/miniprogram-manager.service`

Required directories:

- `/root/MiniProgramManager/ops-admin-java`
- `/root/MiniProgramManager/ops-admin-web/dist`
- `/root/MiniProgramManager/data/homepage-config`
- `/root/MiniProgramManager/data/service-orders`

Start commands:

```bash
systemctl daemon-reload
systemctl enable miniprogram-manager
systemctl start miniprogram-manager
systemctl status miniprogram-manager
```

Useful checks:

```bash
curl http://127.0.0.1:3100/ops-admin/
curl http://127.0.0.1:3100/v1/admin/config/homepage/current
curl http://8.129.13.114/ops-admin/
```
