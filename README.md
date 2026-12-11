# Firebase Firestore Base Service

Base Angular service and item interface to read and write the documents of a Cloud Firestore collection with [AngularFire](https://github.com/angular/angularfire), treating each document as an item with an `id`.

## Installation

```bash
npm i firestore-base-service
```

Peer dependencies: `@angular/core` 14+, `@angular/fire` 7.5+ (modular API) and `rxjs` 7+. Your app must provide Firestore:

```typescript
// app.config.ts
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';

export const appConfig: ApplicationConfig = {
    providers: [provideFirebaseApp(() => initializeApp(environment.firebase)), provideFirestore(() => getFirestore())]
};
```

## Usage

Extend your item interface from `ItemInterface` to get the `id` property:

```typescript
import { ItemInterface } from 'firestore-base-service';

export interface Task extends ItemInterface {
    title: string;
    done: boolean;
}
```

Extend your service from `BaseService` and set the collection path in `itemType`:

```typescript
import { Injectable } from '@angular/core';
import { BaseService } from 'firestore-base-service';

@Injectable({ providedIn: 'root' })
export class TaskService extends BaseService<Task> {
    protected readonly itemType = 'tasks'; // better use an enum with all your collections

    // your methods here
}
```

```typescript
const tasks = inject(TaskService);

const task = await tasks.addItem({ title: 'Write docs', done: false }); // task.id is set
await tasks.setItem({ ...task, done: true });
tasks.getItemsObservable().subscribe((items) => console.log(items));
await tasks.deleteItem(task.id);
```

## Methods

| Method                  | Returns                      | Description                                                           |
| ----------------------- | ---------------------------- | --------------------------------------------------------------------- |
| `getItem(id)`           | `Promise<T \| undefined>`    | Current value of an item, `undefined` when it does not exist          |
| `getItems()`            | `Promise<T[]>`               | Current items of the collection                                       |
| `getItemObservable(id)` | `Observable<T \| undefined>` | Emits the item every time it changes                                  |
| `getItemsObservable()`  | `Observable<T[]>`            | Emits the collection every time an item changes                       |
| `addItem(item)`         | `Promise<Partial<T>>`        | Creates the item with a generated id and sets it on the returned item |
| `updateItem(item)`      | `Promise<Partial<T>>`        | Replaces the stored item that has the same `id`                       |
| `setItem(item)`         | `Promise<Partial<T>>`        | `addItem` when the item has no `id`, `updateItem` otherwise           |
| `deleteItem(id)`        | `Promise<void>`              | Deletes the item                                                      |

Protected helpers for your own methods: `firestore`, `getQuery()` (the `CollectionReference`) and `getReference(id)` (the `DocumentReference`).

## Migrating from 1.x

- The package now ships compiled JavaScript and type definitions (1.x published only TypeScript sources and a `main` that did not exist). Import from `firestore-base-service`, not from `firestore-base-service/src`.
- `BaseService` gets Firestore with `inject()` and no longer has constructor parameters. Remove `constructor(firestore: Firestore) { super(firestore); }` from your services, or call `super()` if you need a constructor.
- `@angular/core`, `@angular/fire` and `rxjs` are now peer dependencies.
- New `deleteItem(id)`.

## Development

```bash
npm install
npm test   # builds and runs the tests against the Firestore emulator (needs Java)
```

## Related

Server-side tools for the same Firestore data: [firebase-firestore-export](https://github.com/danilozano413/firebase-firestore-export), [firebase-firestore-import](https://github.com/danilozano413/firebase-firestore-import) and [firebase-project-backup](https://github.com/danilozano413/firebase-project-backup).

## License

[Apache-2.0](LICENSE)
