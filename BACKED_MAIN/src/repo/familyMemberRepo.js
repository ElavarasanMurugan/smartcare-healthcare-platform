import { supabase } from '../lib/supabase';
import { SAMPLE_FAMILY_MEMBERS, SAMPLE_EMERGENCY_CONTACTS } from '../entity/healthModels';

const MEMBERS_KEY = 'caretake_family_members_v1';
const NOTIF_KEY = 'caretake_notifications_v1';

export async function fetchFamilyMembersRepo() {
  try {
    const { data, error } = await supabase
      .from('family_members')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && Array.isArray(data) && data.length > 0) {
      const mapped = data.map(mapSupabaseMemberRow);
      return { data: mapped, source: 'supabase' };
    }
  } catch {
    // fallback to localStorage / sample data
  }

  const cached = localStorage.getItem(MEMBERS_KEY);
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { data: parsed, source: 'local' };
      }
    } catch {
      // ignore
    }
  }

  localStorage.setItem(MEMBERS_KEY, JSON.stringify(SAMPLE_FAMILY_MEMBERS));
  return { data: SAMPLE_FAMILY_MEMBERS, source: 'sample' };
}

function mapSupabaseMemberRow(row) {
  return {
    id: row.id,
    memberCode: row.member_code || '',
    fullName: row.full_name,
    relationship: row.relationship,
    age: row.age,
    gender: row.gender,
    dob: row.date_of_birth,
    bloodGroup: row.blood_group,
    phone: row.phone,
    conditions: row.conditions || [],
    allergies: row.allergies || [],
    medications: row.medications || [],
    emergencyContact: row.emergency_contact,
    riskLevel: row.risk_level || 'STABLE',
    pinned: Boolean(row.pinned),
    isSelf: Boolean(row.is_self),
    initials: (row.full_name || 'FM')
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join(''),
    avatarBg: 'from-violet-500 to-purple-600',
    vitals: {
      heartRate: 76,
      systolicBp: 120,
      diastolicBp: 80,
      spo2: 98,
      temperature: 36.7,
      respiratoryRate: 16,
      healthScore: row.health_score || 82,
    },
    symptoms: [],
  };
}

export async function findMemberByCodeRepo(memberCode) {
  const normalized = (memberCode || '').trim();
  if (!normalized) {
    return { found: false, error: 'Please enter a valid Member Code.' };
  }

  try {
    const { data, error } = await supabase
      .from('family_members')
      .select('*')
      .ilike('member_code', normalized)
      .maybeSingle();

    if (error) {
      return { found: false, error: 'No user found' };
    }

    if (!data) {
      return { found: false, error: 'No user found' };
    }

    return { found: true, member: mapSupabaseMemberRow(data), source: 'supabase' };
  } catch {
    return { found: false, error: 'No user found' };
  }
}

export function saveFamilyMembersCache(members) {
  localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
}

export async function createFamilyMemberRepo(member) {
  try {
    await supabase.from('family_members').insert([
      {
        full_name: member.fullName,
        relationship: member.relationship,
        age: member.age,
        gender: member.gender,
        date_of_birth: member.dob || null,
        blood_group: member.bloodGroup,
        phone: member.phone,
        conditions: member.conditions,
        allergies: member.allergies,
        medications: member.medications,
        emergency_contact: member.emergencyContact,
        risk_level: member.riskLevel || 'MODERATE',
        health_score: member.vitals?.healthScore || null,
        pinned: Boolean(member.pinned),
        is_self: Boolean(member.isSelf),
      },
    ]);
  } catch {
    // graceful fallback
  }
  return member;
}

export function fetchEmergencyContactsRepo() {
  return SAMPLE_EMERGENCY_CONTACTS;
}

export function fetchNotificationsCache() {
  try {
    const raw = localStorage.getItem(NOTIF_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [
    {
      id: 'notif-1',
      title: 'Critical Risk Alert: Father',
      message: 'BP 150/95 mmHg, Temp 37.8°C and slight dizziness reported.',
      severity: 'CRITICAL',
      isRead: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'notif-2',
      title: 'Lab Report Ready',
      message: 'Complete Blood Count (Jan 26, 2025) marked Normal by Dr. Ananya Sharma.',
      severity: 'INFO',
      isRead: false,
      createdAt: new Date().toISOString(),
    },
  ];
}

export function saveNotificationsCache(items) {
  localStorage.setItem(NOTIF_KEY, JSON.stringify(items));
}
