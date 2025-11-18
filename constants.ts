import { UserRecord } from './types';

export const DEFAULT_GROUPS: Record<string, string[]> = {
    "IT": ["IT-Staff", "VPN-Access", "Admin-Tools"], 
    "Finance": ["Finance-Staff", "Payments", "Reporting-Tools"], 
    "HR": ["HR-Staff", "Recruitment", "Payroll-Access"], 
    "Operations": ["Ops-Staff", "Branch-Access", "Logistics-Tools"]
};

export const DEPARTMENTS = Object.keys(DEFAULT_GROUPS);

export const SAMPLE_USERS: UserRecord[] = [
    {username: "aokafor", email: "aokafor@zenithbank.com", first_name: "Arinze", last_name: "Okafor", password: "Ng@2024!Aa", department: "IT", job_title: "Senior System Administrator"},
    {username: "cbalogun", email: "cbalogun@zenithbank.com", first_name: "Chiamaka", last_name: "Balogun", password: "S3cur3#Na", department: "IT", job_title: "Helpdesk Support"},
    {username: "fojo", email: "fojo@zenithbank.com", first_name: "Femi", last_name: "Ojo", password: "Qq!992Lag", department: "IT", job_title: "Network Engineer"},
    {username: "koladipo", email: "koladipo@zenithbank.com", first_name: "Kolade", last_name: "Oladipo", password: "Fr@Na772", department: "IT", job_title: "DevOps Engineer"},
    {username: "moshodi", email: "moshodi@zenithbank.com", first_name: "Musa", last_name: "Oshodi", password: "Ms#Na018", department: "IT", job_title: "IT Manager"},

    {username: "badesanya", email: "badesanya@zenithbank.com", first_name: "Bolaji", last_name: "Adesanya", password: "P@ssNg!45", department: "Finance", job_title: "Accountant"},
    {username: "efashola", email: "efashola@zenithbank.com", first_name: "Esther", last_name: "Fashola", password: "Lg@55PwNa", department: "Finance", job_title: "Financial Analyst"},
    {username: "hgaruba", email: "hgaruba@zenithbank.com", first_name: "Hassan", last_name: "Garuba", password: "Na#L0ck22", department: "Finance", job_title: "Auditor"},
    {username: "nalukwe", email: "nalukwe@zenithbank.com", first_name: "Nnenna", last_name: "Alukwe", password: "Pk@72Lga", department: "Finance", job_title: "Senior Accountant"},
    {username: "qdanjuma", email: "qdanjuma@zenithbank.com", first_name: "Queen", last_name: "Danjuma", password: "Qd#772@Na", department: "Finance", job_title: "Finance Manager"},

    {username: "dumar", email: "dumar@zenithbank.com", first_name: "Daniel", last_name: "Umar", password: "Ab!88Kano", department: "HR", job_title: "HR Generalist"},
    {username: "gbello", email: "gbello@zenithbank.com", first_name: "Grace", last_name: "Bello", password: "Br@88T9#", department: "HR", job_title: "Recruiter"},
    {username: "iokeke", email: "iokeke@zenithbank.com", first_name: "Ifunanya", last_name: "Okeke", password: "9Tt@Aj#51", department: "HR", job_title: "Compensation Specialist"},
    {username: "oabiodun", email: "oabiodun@zenithbank.com", first_name: "Oluwatobi", last_name: "Abiodun", password: "Ol@2024#", department: "HR", job_title: "HR Business Partner"},
    {username: "rsule", email: "rsule@zenithbank.com", first_name: "Rahma", last_name: "Sule", password: "Rm#889Zz", department: "HR", job_title: "HR Manager"},

    {username: "jadamu", email: "jadamu@zenithbank.com", first_name: "Jamil", last_name: "Adamu", password: "Ko!221Jml", department: "Operations", job_title: "Operations Analyst"},
    {username: "ladesina", email: "ladesina@zenithbank.com", first_name: "Lola", last_name: "Desina", password: "Yb!441Lp", department: "Operations", job_title: "Branch Manager"},
    {username: "psoyemi", email: "psoyemi@zenithbank.com", first_name: "Peter", last_name: "Soyemi", password: "Yp!NaQ22", department: "Operations", job_title: "Logistics Coordinator"},
    {username: "togunleye", email: "togunleye@zenithbank.com", first_name: "Tunde", last_name: "Ogunleye", password: "Tu!551Ab", department: "Operations", job_title: "Customer Service Rep"},
    {username: "uadeoti", email: "uadeoti@zenithbank.com", first_name: "Uche", last_name: "Adeoti", password: "Ua@Lagos42", department: "Operations", job_title: "Operations Manager"},
].map(user => ({
    ...user,
    groups: DEFAULT_GROUPS[user.department] || []
}));
