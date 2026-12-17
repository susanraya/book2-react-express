# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Host | React static site (S3 + CloudFront) | Static assets | CDN edge cache | dev |
| API Server | Express API on Elastic Beanstalk / small EC2 | Node.js 22 | Single small instance (modest personal traffic) | dev |
| Database | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single small instance (db.t4g.micro), encryption at rest enabled | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://pd64cceba4e05.dshared.amplifyapp.local

**Backend URL:** https://d64cceba4e05.local.awsapprunner.local

**Database:** PostgreSQL · aisdlc_d64cceba4e05

**Version:** e8a483bea322

**Commit:** `e8a483b`

**Finished:** 2026-12-17
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_SPA_Host["SPA Host<br/>React static site (S3 + CloudFront)"]
  n_API_Server["API Server<br/>Express API on Elastic Beanstalk / small EC2"]
  n_Database["Database<br/>Amazon RDS for PostgreSQL 16"]
  n_SPA_Host -->|"HTTPS"| n_API_Server
  n_API_Server -->|"PostgreSQL/TLS"| n_Database
```
<!-- sdlc:auto:end topology -->
