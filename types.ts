export interface ParkingActivity {
  id: string;
  parkingType: 'Regular' | 'Member';
  entryType: 'Print Ticket' | 'EMoney' | 'Members Card';
  checkIn: string;
  checkOut: string | null;
  duration: string;
  fee: number;
  status: 'Parked' | 'Completed';
  memberId?: string;
  membersCardId?: string;
  paymentType: 'Cash' | 'Emoney' | 'Members Card' | 'Special Condition';
  paidAmount: number;
  remarks?: string;
  plateImageUrl?: string;
}

export interface PaymentHistory {
  date: string;
  amount: number;
  proofUrl: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  membershipType: 'Patient Related' | 'Employee' | 'Paid' | 'Temporary';
  status: 'Active' | 'Inactive';
  startDate: string;
  endDate: string | null;
  patientId?: string;
  membershipCardId: string;
  paymentHistory: PaymentHistory[];
}

export interface Card {
  id: string;
  cardNumber: string;
  currentMemberId: string | null;
  memberHistory: string[]; // List of previous member IDs
  issueDate: string;
  status: 'Inactive' | 'Unretrieved' | 'Active' | 'Expired' | 'Missing' | 'Broken / Scraps' | 'Wrong Inputs';
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  lastLogin: string;
  status: 'Active' | 'Suspended';
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

export interface FeeSetup {
    id: string;
    parkingType: 'Regular' | 'Member';
    feePerHour: number;
    injuryTimeMinutes: number;
}

export interface MembershipFee {
  id: string;
  membershipType: 'Patient Related' | 'Employee' | 'Paid' | 'Temporary';
  fee: number;
}