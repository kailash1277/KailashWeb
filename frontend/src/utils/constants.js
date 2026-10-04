export const BLOOD_GROUPS = [
  'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'
];

export const URGENCY_LEVELS = [
  { value: 'CRITICAL', label: 'Critical (Immediate)', color: 'bg-red-600 text-white border-red-700' },
  { value: 'HIGH', label: 'High (Within 6-12h)', color: 'bg-rose-500 text-white border-rose-600' },
  { value: 'NORMAL', label: 'Normal (Elective / Scheduled)', color: 'bg-slate-700 text-white border-slate-800' }
];

export const REQUEST_STATUSES = {
  OPEN: { label: 'Open', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  MATCHING: { label: 'AI Matching', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  RESPONSES_RECEIVED: { label: 'Responses Received', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  COORDINATING: { label: 'Coordinating', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  FULFILLED: { label: 'Fulfilled', color: 'bg-slate-100 text-slate-700 border-slate-300' },
  CANCELLED: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500 border-gray-200' }
};

export const DEMO_CREDENTIALS = {
  donor: {
    email: 'demo.donor@oorumblood.local',
    password: 'DemoDonor123!',
    label: 'Demo Donor (O+ / Chennai)'
  },
  hospital: {
    email: 'demo.hospital@oorumblood.local',
    password: 'DemoHosp123!',
    label: 'Demo Hospital (Example City Hospital - Verified)'
  },
  admin: {
    email: 'demo.admin@oorumblood.local',
    password: 'DemoAdmin123!',
    label: 'Demo Admin (Platform Administration)'
  }
};

export const CLINICAL_DISCLAIMER = 
  "AI-assisted coordination only. Final medical eligibility and compatibility must be confirmed by qualified healthcare professionals.";
