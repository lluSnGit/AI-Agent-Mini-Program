# ops-admin-java

Spring Boot admin backend for:

- homepage card add/delete/edit/reorder
- config publish and rollback
- create service work orders after successful payment
- list and process internal service todos
- serving the existing `ops-admin-web/dist` admin page

## Planned URLs

- `GET /ops-admin/`
- `GET /v1/admin/config/homepage/current`
- `GET /v1/admin/config/homepage/versions`
- `PUT /v1/admin/config/homepage/publish`
- `POST /v1/admin/config/homepage/rollback`
- `GET /v1/public/config/homepage`
- `POST /v1/internal/service-orders/paid`
- `GET /v1/admin/service-todos`
- `GET /v1/admin/service-todos/{todoId}`
- `PATCH /v1/admin/service-todos/{todoId}`

## Notes

- Default storage is file-based under `./data/homepage-config`
- Service order storage is file-based under `./data/service-orders`
- `ops-admin-web` is reused as static frontend; no frontend rewrite is required for card operations
- Payment success can call `POST /v1/internal/service-orders/paid` to generate a user order plus an internal todo in one step
- `POST /v1/internal/service-orders/paid` supports optional `X-Internal-Token`; set `app.service-orders.internal-token` in Spring and `ADMIN_BACKEND_INTERNAL_TOKEN` in the cloud function together
- Internal staff can work from `service-todos` using `pending / processing / completed` statuses

## Local Test

- Java: `D:\dev\jdk`
- Maven: `D:\dev\tools\apache-maven-3.9.13\bin\mvn`
- Example: `mvn test`
