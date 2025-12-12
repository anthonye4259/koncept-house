// Type definitions for Koncept Property Management

// Building (2 buildings in Atlanta)
export interface Building {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    totalUnits: number;
    amenities: string[];
    imageUrl?: string;
    createdAt: Date;
}

// Unit within a building
export interface Unit {
    id: string;
    buildingId: string;
    number: string;
    floor: number;
    bedrooms: number;
    bathrooms: number;
    sqft: number;
    rentAmount: number;
    depositAmount: number;
    status: 'occupied' | 'vacant' | 'maintenance';
    features: string[];
}

// Tenant information
export interface Tenant {
    id: string;
    uid: string; // Firebase Auth UID
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    unitId: string;
    unitNumber: string;
    buildingId: string;
    businessName?: string;
    leaseStart: Date;
    leaseEnd: Date;
    balance: number;
    autoPayEnabled: boolean;
    emergencyContact?: {
        name: string;
        phone: string;
        relationship: string;
    };
    createdAt: Date;
}

// Maintenance request
export interface MaintenanceRequest {
    id: string;
    tenantId: string;
    unitId: string;
    buildingId: string;
    category: 'lockout' | 'key' | 'hvac' | 'plumbing' | 'electrical' | 'appliance' | 'other';
    title: string;
    description: string;
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
    priority: 'low' | 'medium' | 'high' | 'emergency';
    images?: string[];
    assignedTo?: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
    completedAt?: Date;
}

// Payment record
export interface Payment {
    id: string;
    tenantId: string;
    unitId: string;
    amount: number;
    date: Date;
    dueDate: Date;
    type: 'rent' | 'deposit' | 'fee' | 'late_fee' | 'other';
    status: 'completed' | 'pending' | 'failed' | 'refunded';
    method: 'card' | 'bank' | 'check' | 'cash';
    description?: string;
    stripePaymentId?: string;
}

// Community event
export interface CommunityEvent {
    id: string;
    buildingId: string;
    title: string;
    description: string;
    date: Date;
    startTime: string;
    endTime: string;
    location: string;
    imageUrl?: string;
    maxAttendees?: number;
    rsvps: string[]; // tenant IDs who RSVP'd
    createdBy: string;
    createdAt: Date;
}

// Chat message for building communication
export interface ChatMessage {
    id: string;
    buildingId: string;
    senderId: string;
    senderName: string;
    senderRole: 'tenant' | 'manager' | 'admin';
    content: string;
    createdAt: Date;
}

// User role for authorization
export type UserRole = 'tenant' | 'manager' | 'admin';

// User profile (extends Firebase Auth user)
export interface UserProfile {
    uid: string;
    email: string;
    role: UserRole;
    tenantId?: string;
    buildingIds?: string[]; // For managers who manage multiple buildings
    createdAt: Date;
}
