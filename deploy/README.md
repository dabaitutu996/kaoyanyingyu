# Deploy Notes

V1 先只生成部署资料，不实际部署。

建议结构：

1. ECS / 云主机安装 Node.js 20、Nginx、PM2
2. 项目放到 `/srv/exam-reader`
3. `npm install && npm run build`
4. PM2 启动 `npm run start`
5. Nginx 反向代理到 `127.0.0.1:3000`
6. HTTPS 用 Certbot 或云厂商证书

ICP、Smoke Test、正式打 tag 按总控要求保留到人工执行。
