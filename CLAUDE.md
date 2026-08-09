# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is **pnpm**. Server listens on `process.env.PORT ?? 5003`, all routes under the global `/api` prefix.

```bash
pnpm install
pnpm run start:dev        # watch mode
pnpm run start:prod       # runs dist/main (requires build first)
pnpm run build            # nest build -> dist/
pnpm run lint             # eslint --fix over {src,apps,libs,test}
pnpm run format           # prettier --write

pnpm run test             # jest unit tests (*.spec.ts under src/)
pnpm run test:e2e         # jest with test/jest-e2e.json
pnpm run test:cov
pnpm jest path/to/file.spec.ts        # single test file
pnpm jest -t "test name substring"    # single test by name
```

A local MongoDB must be running — the connection string is hardcoded in `app.module.ts` as `mongodb://localhost:27017/blogs-platform` (not env-driven).

## Architecture

NestJS + Mongoose (MongoDB) REST API. A single feature area, `bloggers-platform` (blogs + posts), plus a `testing` utility module.

### Layered structure (per feature)

Each feature follows a strict four-layer layout — replicate it when adding features:

- **`api/`** — controllers, plus `input-dto/` (request/query DTOs) and `view-dto/` (response DTOs).
- **`application/`** — `*.service.ts`, holds write/business logic.
- **`infrastructure/`** — `*.repository.ts` for writes; **`infrastructure/query/`** holds the separate `*.query-repository.ts` for reads. Read and write paths are deliberately split (CQRS-style): controllers call the **query repository** for GETs and the **service** for mutations.
- **`domain/`** — Mongoose entity (`*.entity.ts`).
- **`dto/`** — internal command DTOs (e.g. `CreateBlogDto`) shared between service and entity.

### Domain entity conventions

Entities are decorated classes wired with `SchemaFactory.createForClass` + `Schema.loadClass` (so methods/getters live on documents). Each entity exports `XDocument` (`HydratedDocument<X>`) and `XModelType` (`Model<XDocument> & typeof X`). Patterns to follow:

- `@Schema({ timestamps: true })` provides `createdAt`/`updatedAt`.
- **Static factory** `createInstance(dto)` builds new documents — call it via the injected model (`this.BlogModel.createInstance(dto)`), not `new`.
- **Soft delete**: a nullable `deletedAt` prop; `makeDeleted()` sets it (throws if already deleted). Every read filters `{ deletedAt: null }` — there are no hard deletes outside the testing module.
- Instance `update(dto)` mutates fields in place; persistence is done by the repository's `save(doc)` (calls `doc.save()`).

### Controller / repository flow

Mutation endpoints return the view model by id: the controller calls the service to mutate, then re-reads through the query repository's `getByIdOrNotFoundFail` (which throws `NotFoundException`). View DTOs are plain classes with a static `mapToView(doc)` mapper; never return raw documents.

### Pagination

Query-param DTOs extend `BaseQueryParams` (`src/core/dto/`), giving `pageNumber`/`pageSize`/`sortDirection` (`class-transformer` `@Type(() => Number)` coercion) and `calculateSkip()`. List endpoints return `PaginatedViewDto.mapToView({ items, totalCount, page, size })`, which computes `pagesCount`. `ValidationPipe({ transform: true })` is global, so DTO defaults and type coercion apply automatically.

### Module wiring

Register entities with `MongooseModule.forFeature([{ name: X.name, schema: XSchema }])` inside the feature module (`bloggers-platform.module.ts`), and list the controller, service, repository, and query-repository in `providers`.

### Testing module

`src/modules/testing` exposes `DELETE /api/testing/all-data`, which wipes every collection — used to reset state between e2e runs.

## Notes / current state

The **posts** feature is partially scaffolded: `PostsController` is an empty stub, and `Post`/`PostService` are not yet registered in `bloggers-platform.module.ts` (no `forFeature` for `Post`, `PostService` listed but its model is unprovided). The **blogs** feature is the complete reference implementation — mirror it when finishing posts.

Codebase comments are in Russian; matching that is fine but not required.