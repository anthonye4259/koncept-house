// Seed script for Koncept Property Management
// Run this script to populate Firebase with initial building and unit data
// Usage: npx ts-node scripts/seed-buildings.ts

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

// Initialize Firebase Admin (requires service account key)
// Place your service account key JSON file in the project root
const serviceAccount = require('../koncept-98335-firebase-adminsdk-fbsvc-b62eb93afb.json');

initializeApp({
    credential: cert(serviceAccount),
});

const db = getFirestore();

// ==================== BUILDING DATA ====================
// Two Atlanta buildings for Koncept House

const buildings = [
    {
        id: 'capitol-view',
        name: 'Koncept House Capitol View',
        address: 'Capitol View',
        city: 'Atlanta',
        state: 'GA',
        zipCode: '30315',
        totalUnits: 28,
        amenities: [
            'Rooftop Terrace',
            'Coworking Space',
            'High-Speed WiFi',
            'Conference Rooms',
            'Community Kitchen',
            'Covered Parking',
            'Package Lockers',
        ],
        createdAt: Timestamp.now(),
    },
    {
        id: 'castleberry-hill',
        name: 'Koncept House Castleberry Hill',
        address: 'Castleberry Hill',
        city: 'Atlanta',
        state: 'GA',
        zipCode: '30313',
        totalUnits: 28,
        amenities: [
            'Courtyard',
            'Business Center',
            'Meeting Rooms',
            'Fast Internet',
            'Shared Kitchen',
            'Street Parking',
            'Mail Center',
        ],
        createdAt: Timestamp.now(),
    },
];

// ==================== UNIT DATA ====================
// Generate units for each building

function generateUnits(buildingId: string) {
    const units = [];
    const floors = 7; // 7 floors per building
    const unitsPerFloor = 4; // 4 units per floor = 28 units

    const unitTypes = [
        { bedrooms: 0, bathrooms: 1, sqft: 400, rentAmount: 1200, depositAmount: 1200 }, // Studio
        { bedrooms: 1, bathrooms: 1, sqft: 550, rentAmount: 1600, depositAmount: 1600 },
        { bedrooms: 1, bathrooms: 1, sqft: 700, rentAmount: 1900, depositAmount: 1900 },
        { bedrooms: 2, bathrooms: 1, sqft: 900, rentAmount: 2400, depositAmount: 2400 },
    ];

    for (let floor = 1; floor <= floors; floor++) {
        for (let unit = 1; unit <= unitsPerFloor; unit++) {
            const unitNumber = `${floor}0${unit}`;
            const unitType = unitTypes[(floor + unit) % unitTypes.length];

            units.push({
                buildingId,
                number: unitNumber,
                floor,
                ...unitType,
                status: 'vacant', // Start all units as vacant
                features: [
                    'High Ceilings',
                    'Large Windows',
                    'Central HVAC',
                    'Hardwood Floors',
                    floor >= 5 ? 'City Views' : 'Courtyard Views',
                ],
            });
        }
    }

    return units;
}

// ==================== SAMPLE EVENTS ====================

function generateEvents(buildingId: string, buildingName: string) {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    return [
        {
            buildingId,
            title: 'Networking Happy Hour',
            description: `Connect with fellow entrepreneurs and creatives at ${buildingName}. Drinks and snacks provided!`,
            date: Timestamp.fromDate(new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 15)),
            startTime: '5:00 PM',
            endTime: '7:00 PM',
            location: 'Community Space',
            rsvps: [],
            createdBy: 'admin',
            createdAt: Timestamp.now(),
        },
        {
            buildingId,
            title: 'Business Workshop',
            description: 'Learn about marketing strategies for small businesses. Open to all tenants.',
            date: Timestamp.fromDate(new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 22)),
            startTime: '2:00 PM',
            endTime: '4:00 PM',
            location: 'Conference Room',
            rsvps: [],
            createdBy: 'admin',
            createdAt: Timestamp.now(),
        },
    ];
}

// ==================== MAIN SEED FUNCTION ====================

async function seedDatabase() {
    console.log('🏗️  Starting database seed for Koncept House...\n');

    try {
        // Create buildings with specific IDs
        console.log('📍 Creating buildings...');

        for (const building of buildings) {
            const { id, ...buildingData } = building;
            await db.collection('buildings').doc(id).set(buildingData);
            console.log(`   ✓ Created ${building.name} (ID: ${id})`);
        }

        // Create units for each building
        console.log('\n🏠 Creating units...');
        let totalUnits = 0;

        for (const building of buildings) {
            const units = generateUnits(building.id);

            for (const unit of units) {
                await db.collection('units').add(unit);
                totalUnits++;
            }
            console.log(`   ✓ Created ${units.length} units for ${building.name}`);
        }

        // Create sample events
        console.log('\n📅 Creating sample events...');

        for (const building of buildings) {
            const events = generateEvents(building.id, building.name);
            for (const event of events) {
                await db.collection('events').add(event);
            }
            console.log(`   ✓ Created ${events.length} events for ${building.name}`);
        }

        console.log('\n✅ Database seed completed successfully!');
        console.log(`   - ${buildings.length} buildings`);
        console.log(`   - ${totalUnits} units`);
        console.log(`   - ${buildings.length * 2} events`);
        console.log('\n📋 Building IDs:');
        buildings.forEach((b) => {
            console.log(`   ${b.name}: ${b.id}`);
        });

    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();
