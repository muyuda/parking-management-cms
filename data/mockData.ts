import type { ParkingActivity, Member, Card, User, Role, FeeSetup, MembershipFee } from '../types';

export const mockParkingActivity: ParkingActivity[] = [
  { id: 'PA001', parkingType: 'Member', entryType: 'Members Card', membersCardId: 'MC-001', checkIn: '2024-07-21 08:00', checkOut: '2024-07-21 17:00', duration: '9h 0m', fee: 0, status: 'Completed', memberId: 'M001', paymentType: 'Members Card', paidAmount: 0, remarks: '', plateImageUrl: 'https://placehold.co/600x400/1E293B/F1F5F9/png?text=CCTV+Snapshot+1' },
  { id: 'PA002', parkingType: 'Regular', entryType: 'Print Ticket', checkIn: '2024-07-21 09:15', checkOut: '2024-07-21 12:30', duration: '3h 15m', fee: 20000, status: 'Completed', paymentType: 'Special Condition', paidAmount: 20000, remarks: 'Customer lost ticket, fee adjusted.', plateImageUrl: 'https://placehold.co/600x400/1E293B/F1F5F9/png?text=CCTV+Snapshot+2' },
  { id: 'PA003', parkingType: 'Regular', entryType: 'EMoney', checkIn: '2024-07-21 10:00', checkOut: null, duration: '...', fee: 0, status: 'Parked', paymentType: 'Emoney', paidAmount: 0, remarks: '', plateImageUrl: 'https://placehold.co/600x400/1E293B/F1F5F9/png?text=CCTV+Snapshot+3' },
  { id: 'PA004', parkingType: 'Member', entryType: 'Members Card', membersCardId: 'MC-002', checkIn: '2024-07-21 11:30', checkOut: null, duration: '...', fee: 0, status: 'Parked', memberId: 'M002', paymentType: 'Members Card', paidAmount: 0, remarks: '', plateImageUrl: 'https://placehold.co/600x400/1E293B/F1F5F9/png?text=CCTV+Snapshot+4' },
];

export const mockFeeSetups: FeeSetup[] = [
    { id: 'FS01', parkingType: 'Regular', feePerHour: 5000, injuryTimeMinutes: 15 },
    { id: 'FS02', parkingType: 'Member', feePerHour: 0, injuryTimeMinutes: 60 },
];

export const mockMembershipFees: MembershipFee[] = [
    { id: 'MF01', membershipType: 'Patient Related', fee: 0 },
    { id: 'MF02', membershipType: 'Employee', fee: 50000 },
    { id: 'MF03', membershipType: 'Paid', fee: 250000 },
    { id: 'MF04', membershipType: 'Temporary', fee: 100000 },
];

export const mockMembers: Member[] = [
  { 
    id: 'M001', name: 'John Doe', email: 'john@example.com', phone: '08123456789',
    membershipType: 'Paid', status: 'Active', 
    startDate: '2024-01-15', endDate: '2025-01-15',
    membershipCardId: 'MC-001',
    paymentHistory: [
      { date: '2024-01-15', amount: 250000, proofUrl: 'https://placehold.co/600x400/1E293B/F1F5F9/png?text=Payment+Proof' }
    ]
  },
  { 
    id: 'M002', name: 'Jane Smith (Employee)', email: 'jane@example.com', phone: '08987654321', 
    membershipType: 'Employee', status: 'Active', 
    startDate: '2023-05-20', endDate: '2025-05-20', // This member is no longer expired
    membershipCardId: 'MC-002',
    paymentHistory: [
      { date: '2023-05-20', amount: 50000, proofUrl: 'https://placehold.co/600x400/1E293B/F1F5F9/png?text=Payment+Proof' }
    ]
  },
  { 
    id: 'M003', name: 'Peter Jones (Patient)', email: 'peter@example.com', phone: '08111222333',
    membershipType: 'Patient Related', status: 'Active',
    startDate: '2024-02-10', endDate: '2024-08-10',
    patientId: 'P-12345',
    membershipCardId: 'MC-003',
    paymentHistory: [] // Free membership
  },
  { 
    id: 'M004', name: 'Inactive Member', email: 'inactive@example.com', phone: '08111222444',
    membershipType: 'Paid', status: 'Inactive',
    startDate: '2023-01-01', endDate: '2024-01-01',
    membershipCardId: 'MC-004',
    paymentHistory: [
        { date: '2023-01-01', amount: 250000, proofUrl: 'https://placehold.co/600x400/1E293B/F1F5F9/png?text=Payment+Proof' }
    ]
  },
  { 
    id: 'M005', name: 'Sarah Connor', email: 'sarah@example.com', phone: '08123451122',
    membershipType: 'Employee', status: 'Active', 
    startDate: '2024-03-01', endDate: '2025-03-01',
    membershipCardId: 'MC-005',
    paymentHistory: [
      { date: '2024-03-01', amount: 50000, proofUrl: 'https://placehold.co/600x400/1E293B/F1F5F9/png?text=Payment+Proof' }
    ]
  },
  { 
    id: 'M006', name: 'Kyle Reese', email: 'kyle@example.com', phone: '08123453344',
    membershipType: 'Paid', status: 'Active', 
    startDate: '2024-06-10', endDate: '2025-06-10',
    membershipCardId: 'MC-006',
    paymentHistory: [
      { date: '2024-06-10', amount: 250000, proofUrl: 'https://placehold.co/600x400/1E293B/F1F5F9/png?text=Payment+Proof' }
    ]
  },
  { 
    id: 'M007', name: 'Temporary User', email: 'temp@example.com', phone: '08123459988',
    membershipType: 'Temporary', status: 'Active', 
    startDate: '2024-07-01', endDate: '2024-10-01', // 3 months
    membershipCardId: 'C004',
    paymentHistory: [
      { date: '2024-07-01', amount: 100000, proofUrl: 'https://placehold.co/600x400/1E293B/F1F5F9/png?text=Payment+Proof' }
    ]
  },
  { 
    id: 'M008', name: 'Ongoing Patient Family', email: 'ongoing.patient@example.com', phone: '08123456780',
    membershipType: 'Patient Related', status: 'Active',
    startDate: '2024-07-20', endDate: null,
    patientId: 'P-54321',
    membershipCardId: 'C009',
    paymentHistory: [] // Free membership
  },
];


export const mockCards: Card[] = [
  { id: 'C001', cardNumber: '**** **** **** 1111', currentMemberId: 'M001', memberHistory: [], issueDate: '2023-01-15', status: 'Active' },
  { id: 'C002', cardNumber: '**** **** **** 2222', currentMemberId: null, memberHistory: ['M002'], issueDate: '2023-05-20', status: 'Expired' },
  { id: 'C003', cardNumber: '**** **** **** 3333', currentMemberId: 'M003', memberHistory: [], issueDate: '2024-02-10', status: 'Active' },
  { id: 'C004', cardNumber: '**** **** **** 4444', currentMemberId: 'M007', memberHistory: ['M001', 'M004'], issueDate: '2022-06-01', status: 'Active' },
  { id: 'C005', cardNumber: '**** **** **** 5555', currentMemberId: 'M005', memberHistory: [], issueDate: '2024-07-20', status: 'Unretrieved' },
  { id: 'C006', cardNumber: '**** **** **** 6666', currentMemberId: null, memberHistory: ['M00X'], issueDate: '2024-01-01', status: 'Missing' },
  { id: 'C007', cardNumber: '**** **** **** 7777', currentMemberId: null, memberHistory: [], issueDate: '2024-02-01', status: 'Broken / Scraps' },
  { id: 'C008', cardNumber: '**** **** **** 8888', currentMemberId: null, memberHistory: [], issueDate: '2024-03-01', status: 'Wrong Inputs' },
  { id: 'C009', cardNumber: '**** **** **** 9999', currentMemberId: 'M008', memberHistory: [], issueDate: '2024-07-20', status: 'Active' },
];

export const mockUsers: User[] = [
  { id: 'U001', username: 'admin', email: 'admin@parkcms.com', role: 'Administrator', lastLogin: '2024-07-21 07:55', status: 'Active' },
  { id: 'U002', username: 'operator1', email: 'op1@parkcms.com', role: 'Operator', lastLogin: '2024-07-21 07:50', status: 'Active' },
  { id: 'U003', username: 'supervisor', email: 'spv@parkcms.com', role: 'Supervisor', lastLogin: '2024-07-20 18:00', status: 'Suspended' },
];

export const mockRoles: Role[] = [
  { id: 'R001', name: 'Administrator', description: 'Full access to all system features.', permissions: ['create_user', 'edit_user', 'delete_user', 'view_dashboard', 'manage_parking', 'manage_members'] },
  { id: 'R002', name: 'Supervisor', description: 'Can view reports and manage operators.', permissions: ['view_dashboard', 'manage_parking'] },
  { id: 'R003', name: 'Operator', description: 'Handles day-to-day parking operations.', permissions: ['manage_parking'] },
];