import type { DocumentData } from '@angular/fire/firestore';

export interface ItemInterface extends DocumentData {
    id?: string;
}
