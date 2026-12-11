import { inject } from '@angular/core';
import {
    type CollectionReference,
    type DocumentData,
    type DocumentReference,
    Firestore,
    addDoc,
    collection,
    collectionData,
    deleteDoc,
    doc,
    docData,
    setDoc
} from '@angular/fire/firestore';
import { type Observable, firstValueFrom } from 'rxjs';
import type { ItemInterface } from '../../interfaces/item.interface.js';

/**
 * Base service to read and write the items of one Firestore collection.
 *
 * Extend it from an `@Injectable()` service and set `itemType` to the collection path.
 * The Firestore instance is taken from the injector with `inject()`, so subclasses do not need
 * a constructor and the service must be created by Angular (or inside an injection context).
 */
// The `any` default is part of the published API: narrowing it would break `extends BaseService` without a type argument.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export abstract class BaseService<T extends ItemInterface = any> {
    /** Path of the Firestore collection that stores the items. */
    protected abstract readonly itemType: string;

    protected readonly firestore: Firestore = inject(Firestore);

    protected getQuery(): CollectionReference<T> {
        return collection(this.firestore, this.itemType) as CollectionReference<T>;
    }

    protected getReference(id: string): DocumentReference<T> {
        return doc(this.firestore, this.itemType, id) as DocumentReference<T>;
    }

    /** Emits the item (with its `id`) every time it changes, `undefined` when it does not exist. */
    public getItemObservable(id: string): Observable<T | undefined> {
        return docData(this.getReference(id), { idField: 'id' }) as Observable<T | undefined>;
    }

    /** Emits every item of the collection (with their `id`) every time one changes. */
    public getItemsObservable(): Observable<T[]> {
        return collectionData(this.getQuery(), { idField: 'id' }) as Observable<T[]>;
    }

    public getItem(id: string): Promise<T | undefined> {
        return firstValueFrom(this.getItemObservable(id));
    }

    public getItems(): Promise<T[]> {
        return firstValueFrom(this.getItemsObservable());
    }

    /** Creates the item when it has no `id`, replaces it otherwise. */
    public async setItem(item: Partial<T>): Promise<Partial<T>> {
        if (item) {
            if (item.id) {
                return await this.updateItem(item);
            } else {
                return await this.addItem(item);
            }
        }
        return item;
    }

    /** Creates the item with a generated id, which is set on the returned item. */
    public async addItem(item: Partial<T>): Promise<Partial<T>> {
        item.id = (await addDoc<DocumentData, DocumentData>(this.getQuery(), item)).id;
        return item;
    }

    /** Replaces the stored item that has the same `id`. */
    public async updateItem(item: Partial<T>): Promise<Partial<T>> {
        await setDoc<DocumentData, DocumentData>(this.getReference(item.id as string), item);
        return item;
    }

    /** Deletes the item. Does nothing when it does not exist. */
    public async deleteItem(id: string): Promise<void> {
        await deleteDoc(this.getReference(id));
    }
}
