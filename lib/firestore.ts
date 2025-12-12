// Firestore service functions for Koncept Property Management
import {
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    Timestamp,
    limit,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
    Building,
    Unit,
    Tenant,
    MaintenanceRequest,
    Payment,
    CommunityEvent,
    ChatMessage,
} from '@/types';

// ============ BUILDINGS ============

export async function getBuildings(): Promise<Building[]> {
    const snapshot = await getDocs(collection(db, 'buildings'));
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
    })) as Building[];
}

export async function getBuilding(buildingId: string): Promise<Building | null> {
    const docRef = doc(db, 'buildings', buildingId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return {
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: docSnap.data().createdAt?.toDate(),
    } as Building;
}

// ============ UNITS ============

export async function getUnits(buildingId?: string): Promise<Unit[]> {
    let q = collection(db, 'units');
    if (buildingId) {
        q = query(collection(db, 'units'), where('buildingId', '==', buildingId)) as any;
    }
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
    })) as Unit[];
}

export async function getUnit(unitId: string): Promise<Unit | null> {
    const docRef = doc(db, 'units', unitId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...docSnap.data() } as Unit;
}

// ============ TENANTS ============

export async function getTenant(tenantId: string): Promise<Tenant | null> {
    const docRef = doc(db, 'tenants', tenantId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    const data = docSnap.data();
    return {
        id: docSnap.id,
        ...data,
        leaseStart: data.leaseStart?.toDate(),
        leaseEnd: data.leaseEnd?.toDate(),
        createdAt: data.createdAt?.toDate(),
    } as Tenant;
}

export async function getTenantByUid(uid: string): Promise<Tenant | null> {
    const q = query(collection(db, 'tenants'), where('uid', '==', uid));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const docSnap = snapshot.docs[0];
    const data = docSnap.data();
    return {
        id: docSnap.id,
        ...data,
        leaseStart: data.leaseStart?.toDate(),
        leaseEnd: data.leaseEnd?.toDate(),
        createdAt: data.createdAt?.toDate(),
    } as Tenant;
}

export async function updateTenant(tenantId: string, data: Partial<Tenant>): Promise<void> {
    const docRef = doc(db, 'tenants', tenantId);
    await updateDoc(docRef, data);
}

// ============ MAINTENANCE REQUESTS ============

export async function getMaintenanceRequests(tenantId: string): Promise<MaintenanceRequest[]> {
    const q = query(
        collection(db, 'maintenanceRequests'),
        where('tenantId', '==', tenantId),
        orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate(),
            updatedAt: data.updatedAt?.toDate(),
            completedAt: data.completedAt?.toDate(),
        };
    }) as MaintenanceRequest[];
}

export async function createMaintenanceRequest(
    request: Omit<MaintenanceRequest, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
    const docRef = await addDoc(collection(db, 'maintenanceRequests'), {
        ...request,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    });
    return docRef.id;
}

export async function updateMaintenanceRequest(
    requestId: string,
    data: Partial<MaintenanceRequest>
): Promise<void> {
    const docRef = doc(db, 'maintenanceRequests', requestId);
    await updateDoc(docRef, {
        ...data,
        updatedAt: Timestamp.now(),
    });
}

// ============ PAYMENTS ============

export async function getPayments(tenantId: string, limitCount = 10): Promise<Payment[]> {
    const q = query(
        collection(db, 'payments'),
        where('tenantId', '==', tenantId),
        orderBy('date', 'desc'),
        limit(limitCount)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            date: data.date?.toDate(),
            dueDate: data.dueDate?.toDate(),
        };
    }) as Payment[];
}

export async function createPayment(
    payment: Omit<Payment, 'id'>
): Promise<string> {
    const docRef = await addDoc(collection(db, 'payments'), {
        ...payment,
        date: Timestamp.fromDate(payment.date),
        dueDate: Timestamp.fromDate(payment.dueDate),
    });
    return docRef.id;
}

// ============ EVENTS ============

export async function getEvents(buildingId: string): Promise<CommunityEvent[]> {
    const q = query(
        collection(db, 'events'),
        where('buildingId', '==', buildingId),
        orderBy('date', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            date: data.date?.toDate(),
            createdAt: data.createdAt?.toDate(),
        };
    }) as CommunityEvent[];
}

export async function rsvpToEvent(eventId: string, tenantId: string): Promise<void> {
    const docRef = doc(db, 'events', eventId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) throw new Error('Event not found');

    const currentRsvps = docSnap.data().rsvps || [];
    if (!currentRsvps.includes(tenantId)) {
        await updateDoc(docRef, {
            rsvps: [...currentRsvps, tenantId],
        });
    }
}

export async function cancelRsvp(eventId: string, tenantId: string): Promise<void> {
    const docRef = doc(db, 'events', eventId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) throw new Error('Event not found');

    const currentRsvps = docSnap.data().rsvps || [];
    await updateDoc(docRef, {
        rsvps: currentRsvps.filter((id: string) => id !== tenantId),
    });
}

// ============ CHAT MESSAGES ============

export async function getChatMessages(buildingId: string, limitCount = 50): Promise<ChatMessage[]> {
    const q = query(
        collection(db, 'chatMessages'),
        where('buildingId', '==', buildingId),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate(),
        };
    }).reverse() as ChatMessage[]; // Reverse to get chronological order
}

export async function sendChatMessage(
    message: Omit<ChatMessage, 'id' | 'createdAt'>
): Promise<string> {
    const docRef = await addDoc(collection(db, 'chatMessages'), {
        ...message,
        createdAt: Timestamp.now(),
    });
    return docRef.id;
}
