import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
// AngularFire ships partially compiled: the JIT compiler links it when running outside the Angular CLI
import '@angular/compiler';
import { Injector, runInInjectionContext } from '@angular/core';
import { Firestore } from '@angular/fire/firestore';
import { deleteApp, initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore, terminate } from 'firebase/firestore';
import { firstValueFrom, take, toArray } from 'rxjs';
import { BaseService } from '../dist/index.js';

class TaskService extends BaseService {
    itemType = `tasks-${process.pid}-${Date.now()}`;
}

let app;
let firestore;
let service;

before(() => {
    const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '').split(':');
    assert.ok(host && port, 'run with "npm test" (needs the Firestore emulator)');
    app = initializeApp({ projectId: 'demo-test' });
    firestore = getFirestore(app);
    connectFirestoreEmulator(firestore, host, Number(port));
    const injector = Injector.create({ providers: [{ provide: Firestore, useValue: firestore }] });
    service = runInInjectionContext(injector, () => new TaskService());
});

after(async () => {
    await terminate(firestore);
    await deleteApp(app);
});

test('takes Firestore from the injector', () => {
    assert.equal(service.firestore, firestore);
    assert.throws(() => new TaskService(), /injection context/);
});

test('addItem creates the document and sets the generated id', async () => {
    const item = await service.addItem({ title: 'first' });
    assert.ok(item.id);
    assert.deepEqual(await service.getItem(item.id), { id: item.id, title: 'first' });
});

test('setItem adds items without id and replaces items with id', async () => {
    const created = await service.setItem({ title: 'second', done: false });
    assert.ok(created.id);
    await service.setItem({ id: created.id, title: 'second (edited)' });
    assert.deepEqual(await service.getItem(created.id), { id: created.id, title: 'second (edited)' });
});

test('getItems returns every item with its id', async () => {
    const items = await service.getItems();
    assert.deepEqual(items.map((item) => item.title).sort(), ['first', 'second (edited)']);
    assert.ok(items.every((item) => typeof item.id === 'string'));
});

test('getItemObservable emits changes', async () => {
    const { id } = await service.addItem({ title: 'watched' });
    const emissions = firstValueFrom(service.getItemObservable(id).pipe(take(2), toArray()));
    await service.updateItem({ id, title: 'watched twice' });
    assert.deepEqual(
        (await emissions).map((item) => item.title),
        ['watched', 'watched twice']
    );
});

test('deleteItem removes the document', async () => {
    const { id } = await service.addItem({ title: 'temporary' });
    await service.deleteItem(id);
    assert.equal(await service.getItem(id), undefined);
});
