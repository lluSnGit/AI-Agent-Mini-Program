# ops-admin-java

Spring Boot admin backend for:

- homepage card add/delete/edit/reorder
- config publish and rollback
- serving the existing `ops-admin-web/dist` admin page

## Planned URLs

- `GET /ops-admin/`
- `GET /v1/admin/config/homepage/current`
- `GET /v1/admin/config/homepage/versions`
- `PUT /v1/admin/config/homepage/publish`
- `POST /v1/admin/config/homepage/rollback`
- `GET /v1/public/config/homepage`

## Notes

- Default storage is file-based under `./data/homepage-config`
- `ops-admin-web` is reused as static frontend; no frontend rewrite is required for card operations
- A work-order admin module can be added next in the same Spring app
