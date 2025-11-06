import type { ParkingActivity, Member, Card, PaymentHistory } from '../types';

// Helper function to generate a random date within the last N days
const randomDate = (daysAgo: number): Date => {
  const now = new Date();
  const past = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  const randomTime = past.getTime() + Math.random() * (now.getTime() - past.getTime());
  return new Date(randomTime);
};

// Helper to format date and time
const formatDateTime = (date: Date): string => {
  return date.toISOString().replace('T', ' ').substring(0, 16);
};

// --- DATA GENERATION ---
const generateAnalyticsData = () => {
    const parking: ParkingActivity[] = [];
    const members: Member[] = [];
    const cards: Card[] = [];

    const memberCount = 150;
    const cardCount = 200;

    // Generate Members
    for (let i = 1; i <= memberCount; i++) {
        const id = `M${String(i).padStart(3, '0')}`;
        const startDate = randomDate(730); // up to 2 years ago

        const membershipTypes: Member['membershipType'][] = ['Paid', 'Employee', 'Patient Related', 'Temporary'];
        const membershipType = membershipTypes[i % membershipTypes.length];
        
        let endDate: Date | null = new Date(startDate);
        
        if (membershipType === 'Patient Related' && Math.random() < 0.3) { // 30% of patient related are ongoing
            endDate = null;
        } else {
            endDate.setFullYear(startDate.getFullYear() + 1);
        }
        
        const status = ((!endDate || endDate > new Date()) && Math.random() > 0.2) ? 'Active' : 'Inactive';
        
        const paymentHistory: PaymentHistory[] = [];
        let fee = 0;
        if (membershipType === 'Paid') fee = 250000;
        else if (membershipType === 'Employee') fee = 50000;
        else if (membershipType === 'Temporary') fee = 100000;

        if (fee > 0) {
            paymentHistory.push({
                date: startDate.toISOString().split('T')[0],
                amount: fee,
                proofUrl: '#'
            });
        }
        
        members.push({
            id,
            name: `Member ${i}`,
            email: `member${i}@example.com`,
            phone: `081234567${String(i).padStart(3, '0')}`,
            membershipType,
            status,
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate ? endDate.toISOString().split('T')[0] : null,
            membershipCardId: `MC-${String(i).padStart(3, '0')}`,
            paymentHistory,
            patientId: membershipType === 'Patient Related' ? `P-${String(i).padStart(4, '0')}` : undefined
        });
    }

    // Generate Cards
    for (let i = 1; i <= cardCount; i++) {
        const id = `C${String(i).padStart(3, '0')}`;
        const issueDate = randomDate(1000).toISOString().split('T')[0];
        let currentMemberId: string | null = null;
        let status: Card['status'] = 'Inactive';
        
        if (i <= memberCount) { // Assign cards to members
            const member = members[i-1];
            if (member.status === 'Active') {
                currentMemberId = member.id;
                status = 'Active';
            }
        } else { // Extra cards with various statuses
            const statuses: Card['status'][] = ['Inactive', 'Expired', 'Missing', 'Broken / Scraps'];
            status = statuses[i % statuses.length];
        }

        cards.push({
            id,
            cardNumber: `**** **** **** ${String(1000 + i).padStart(4, '0')}`,
            currentMemberId,
            memberHistory: currentMemberId ? [] : [`M${String(Math.floor(Math.random()*memberCount)).padStart(3,'0')}`],
            issueDate,
            status
        });
    }

    // Generate Parking Activity
    const parkingCount = 2500;
    for (let i = 1; i <= parkingCount; i++) {
        const id = `PA${String(i).padStart(4, '0')}`;
        const isMember = Math.random() > 0.4;
        const member = isMember ? members[Math.floor(Math.random() * members.length)] : null;
        const checkInDate = randomDate(365);
        const checkOutDate = new Date(checkInDate.getTime() + (Math.random() * 10 + 1) * 60 * 60 * 1000); // 1-11 hours later
        const isCompleted = Math.random() > 0.1;

        const durationMs = checkOutDate.getTime() - checkInDate.getTime();
        const durationHours = durationMs / (1000 * 60 * 60);
        const fee = isMember ? 0 : Math.ceil(Math.max(0, durationHours)) * 5000;

        parking.push({
            id,
            parkingType: isMember ? 'Member' : 'Regular',
            entryType: isMember ? 'Members Card' : ['Print Ticket', 'EMoney'][i%2] as any,
            checkIn: formatDateTime(checkInDate),
            checkOut: isCompleted ? formatDateTime(checkOutDate) : null,
            duration: isCompleted ? `${Math.floor(durationHours)}h` : '...',
            fee: isCompleted ? fee : 0,
            status: isCompleted ? 'Completed' : 'Parked',
            memberId: member?.id,
            membersCardId: member?.membershipCardId,
            paymentType: isMember ? 'Members Card' : ['Cash', 'Emoney'][i%2] as any,
            paidAmount: isCompleted ? fee : 0
        });
    }

    return { parking, members, cards };
};


const generatedData = generateAnalyticsData();

export const mockParkingActivity: ParkingActivity[] = generatedData.parking;
export const mockMembers: Member[] = generatedData.members;
export const mockCards: Card[] = generatedData.cards;