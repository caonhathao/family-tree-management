# Events contract (wireframe mock)

Mock file: `src/mocks/wireframe/events.mock.ts`

## Events

| Feature | Wireframe | Frontend state | Method | URL | Auth | Request body/query | 200 success `data` | Error codes | Backend status |
|---|---|---|---|---|---|---|---|---|---|
| List events | s12 | calendar/list | GET | `/api/events` | Cookie (`mock.<id>`) | query `groupId` (optional, resolved from session if omitted), `from`, `to`, `page`, `limit` | `IResponseEventDto[]` (mock events) | 404 event missing (detail) | Mock (Task 4) |
| Get event | s12 | dialog | GET | `/api/events/:id` | Cookie | path `id` | `MockEvent` | 404 event missing | Mock (Task 4) |
| Create event | s12 | dialog | POST | `/api/events` | Cookie | `{ groupId?, title, description?, type?, startTime, endTime, isRecurring?, recurrence?, location?, allDay?, familyMemberId? }` | `MockEvent` | 400 missing groupId/title | Mock (Task 4) |
| Update event | s12 | dialog | PATCH | `/api/events/:id` | Cookie | `{ title?, description?, type?, startTime?, endTime?, isRecurring?, recurrence?, location?, allDay?, familyMemberId? }` | `MockEvent` | 404 event missing | Mock (Task 4) |
| Delete event | s12 | dialog | DELETE | `/api/events/:id` | Cookie | path `id` | `null` | 404 event missing | Mock (Task 4) |
| List instances | s12 | dialog | GET | `/api/events/:id/instances` | Cookie | path `id`, query `from`, `to` | `MockEventInstance[]` | 404 event missing | Mock (Task 4) |
| Cancel instance | s12 | dialog | PATCH | `/api/events/:id/instances/:instanceId` | Cookie | path `id`, `instanceId`, body `{ status? }` (defaults to `CANCELLED`) | `MockEventInstance` | 404 event/instance missing | Mock (Task 4) |

## Shapes

- `MockEvent`: `{ id, groupId, title, description, location, startAt, endAt, allDay, familyMemberId, createdBy, createdAt, type, startTime, endTime, isRecurring, createBy, updatedAt, recurrence, instances, group? }`
- `MockEventRecurrence`: `{ id, eventId, freq, interval, endsAt, count }`
- `MockEventInstance`: `{ id, eventId, startTime, endTime, status }`
- `freq`: `DAILY | WEEKLY | MONTHLY`; `status`: `SCHEDULED | ONGOING | COMPLETED | CANCELLED | SKIPPED`.

## Notes

- `GET /api/events` returns all matching events when `from`/`to` are omitted; otherwise filters to events with at least one instance in range and returns only those instances.
- Create/update regenerate instances when time or recurrence changes.
- Cancel instance defaults to `CANCELLED` status.
- 5 seed events for `grp_demo`.
