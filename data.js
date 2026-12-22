// Sample data. The demo clock is fixed so the sample dates stay consistent.
const DEMO_NOW = new Date('2026-12-22T09:50:00');
const NEXT_CALL = { client: 'harbor-health', with: 'Dana Whitfield', minutes: 10 };

const MODULES = {
  projects: { label: 'Projects', color: 'var(--c-projects)' },
  clients:  { label: 'Clients',  color: 'var(--c-clients)' },
  finance:  { label: 'Finance',  color: 'var(--c-finance)' },
  hiring:   { label: 'Hiring',   color: 'var(--c-hiring)' },
  sales:    { label: 'Sales',    color: 'var(--c-sales)' }
};

// Roles decide which modules a person sees. Editors only get Projects and Clients.
const ROLES = {
  admin:     { label: 'Admin',     modules: ['projects', 'clients', 'finance', 'hiring', 'sales'] },
  editor:    { label: 'Editor',    modules: ['projects', 'clients'] },
  recruiter: { label: 'Recruiter', modules: ['clients', 'hiring'] }
};

const CLIENTS = [
  { id: 'harbor-health', name: 'Harbor Health', industry: 'Healthcare', lead: 'Jordan Lee',
    contact: { name: 'Dana Whitfield', role: 'Head of Marketing', email: 'dana.whitfield@harbor.example' } },
  { id: 'kestrel-outdoors', name: 'Kestrel Outdoors', industry: 'Retail', lead: 'Sam Ortiz',
    contact: { name: 'Priya Nair', role: 'Ecommerce Manager' } },
  { id: 'pilot-labs', name: 'Pilot Labs', industry: 'Software', lead: 'Jordan Lee',
    contact: { name: 'Marcus Bell', role: 'CTO' } }
];

// waitingOn is either 'us' (our move) or 'client' (their move). Every module uses it.
const PROJECTS = [
  { id: 'p1', client: 'harbor-health', name: 'Homepage redesign', status: 'Review', due: '2027-01-08', waitingOn: 'us', next: 'Send revised mockups with the new copy' },
  { id: 'p2', client: 'harbor-health', name: 'Patient portal copy', status: 'In progress', due: '2027-01-20', waitingOn: 'client', next: 'Legal sign-off from Dana' },
  { id: 'p3', client: 'kestrel-outdoors', name: 'Spring landing pages', status: 'In progress', due: '2027-01-15', waitingOn: 'us', next: 'Build three landing pages' },
  { id: 'p4', client: 'pilot-labs', name: 'Analytics dashboard', status: 'In progress', due: '2027-02-03', waitingOn: 'client', next: 'Staging API keys from Marcus' }
];

const INVOICES = [
  { id: 'INV-2041', client: 'harbor-health', amount: 12400, due: '2026-12-15', status: 'Overdue', waitingOn: 'client' },
  { id: 'INV-2044', client: 'kestrel-outdoors', amount: 4800, due: '2027-01-05', status: 'Open', waitingOn: 'client' },
  { id: 'INV-2046', client: 'pilot-labs', amount: 7600, due: '2027-01-10', status: 'Open', waitingOn: 'us', note: 'Client asked for a split invoice' }
];

const HIRING = [
  { id: 'h1', client: 'harbor-health', title: 'Senior frontend engineer (contract)', stage: 'Interviewing', candidates: 4, waitingOn: 'us', next: 'Send feedback on two interviews' },
  { id: 'h2', client: 'pilot-labs', title: 'Product designer', stage: 'Offer', candidates: 2, waitingOn: 'client', next: 'Approve offer terms' }
];

const DEALS = [
  { id: 'd1', client: 'harbor-health', name: 'Phase 2: patient portal', value: 64000, stage: 'Proposal', close: '2027-01-31', waitingOn: 'client', next: 'Board decision on proposal' },
  { id: 'd2', client: 'kestrel-outdoors', name: 'Q1 retainer renewal', value: 28000, stage: 'Negotiation', close: '2027-01-18', waitingOn: 'us', next: 'Revise discount offer' },
  { id: 'd3', client: 'pilot-labs', name: 'Analytics expansion', value: 41000, stage: 'Negotiation', close: '2027-02-10', waitingOn: 'client', next: 'Confirm seat count' }
];

// Oldest first. If the last message in a thread is from the client, we owe a reply.
const MESSAGES = [
  { client: 'harbor-health', from: 'us', who: 'Jordan Lee', at: '2026-12-18T11:20', text: 'The copy deck is in your inbox. Let us know what the board thinks.' },
  { client: 'harbor-health', from: 'client', who: 'Dana Whitfield', at: '2026-12-21T16:42', text: 'Can we see the revised homepage mockups before Thursday? The board wants to review them, and legal sent late copy changes we need to fit in.' }
];
