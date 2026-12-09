import { handlePortalError } from '../exceptionHandler/AppExceptionHandler';
import { toFamilyMemberDto } from '../dto/healthDtos';
import {
  fetchMedicalReports,
  analyzeWithOcrScanner,
  checkOcrScannerHealth,
} from '../repo/medicalReportRepo';
import {
  fetchFamilyMembersRepo,
  saveFamilyMembersCache,
  createFamilyMemberRepo,
  findMemberByCodeRepo,
  fetchEmergencyContactsRepo,
  fetchNotificationsCache,
  saveNotificationsCache,
} from '../repo/familyMemberRepo';
import { evaluateMemberRisk, sortFamilyMembers } from '../service/riskClassificationService';
import {
  analyzeSymptomsClinically,
  getSafeHomeRemedies,
  getSafeExercises,
} from '../service/symptomAnalysisService';

export const portalController = {
  async loadInitialData() {
    const [reportsRes, membersRes] = await Promise.all([
      fetchMedicalReports(),
      fetchFamilyMembersRepo(),
    ]);

    const evaluatedMembers = sortFamilyMembers(
      membersRes.data.map((m) => {
        const evalRes = evaluateMemberRisk(m);
        return {
          ...m,
          riskLevel: evalRes.riskLevel,
          riskReasons: evalRes.reasons,
          urgentSos: evalRes.urgentSos,
        };
      })
    );

    return {
      reports: reportsRes.data,
      reportsSource: reportsRes.source,
      members: evaluatedMembers,
      membersSource: membersRes.source,
      emergencyContacts: fetchEmergencyContactsRepo(),
      notifications: fetchNotificationsCache(),
    };
  },

  async checkOcrHealth() {
    try {
      const data = await checkOcrScannerHealth();
      return { ok: true, data };
    } catch (err) {
      return handlePortalError(err, 'OCR Scanner service is offline.');
    }
  },

  async scanAndUploadReport({ file, language, notes, save = true }) {
    try {
      const result = await analyzeWithOcrScanner({ file, language, notes, save });
      const entity = result.report;
      const normalizedReport = entity
        ? {
            id: entity.id || `ocr-${Date.now()}`,
            file_name: entity.fileName || entity.file_name || file.name,
            content_type: entity.contentType || entity.content_type || file.type,
            report_type:
              entity.reportType ||
              entity.report_type ||
              result.analysis?.reportType ||
              'Medical Report',
            overall_status:
              entity.overallStatus ||
              entity.overall_status ||
              result.analysis?.overallStatus ||
              'Normal',
            plain_language_summary:
              entity.plainLanguageSummary ||
              entity.plain_language_summary ||
              result.analysis?.plainLanguageSummary ||
              '',
            analysis_json:
              entity.analysisJson ||
              entity.analysis_json ||
              result.analysis ||
              {},
            created_at: entity.createdAt || entity.created_at || new Date().toISOString(),
          }
        : null;

      return {
        ok: true,
        saved: Boolean(result.saved),
        storageWarning: result.storageWarning,
        report: normalizedReport,
        analysis: result.analysis,
      };
    } catch (err) {
      return handlePortalError(
        err,
        'Failed to reach OCR Scanner backend (ensure OCR_Scaner is running on port 8080).'
      );
    }
  },

  async addFamilyMember(form, currentMembers) {
    try {
      const dto = toFamilyMemberDto(form);
      const evalRes = evaluateMemberRisk(dto);
      const newMember = {
        ...dto,
        id: `member-${Date.now()}`,
        riskLevel: evalRes.riskLevel,
        riskReasons: evalRes.reasons,
        urgentSos: evalRes.urgentSos,
      };
      await createFamilyMemberRepo(newMember);
      const next = sortFamilyMembers([...currentMembers, newMember]);
      saveFamilyMembersCache(next);
      return { ok: true, member: newMember, members: next };
    } catch (err) {
      return handlePortalError(err, 'Failed to add family member.');
    }
  },

  async connectMemberByCode(memberCode, relationship, currentMembers) {
    const lookup = await findMemberByCodeRepo(memberCode);
    if (!lookup.found || !lookup.member) {
      return { ok: false, message: lookup.error || 'No user found' };
    }

    const alreadyExists = currentMembers.some(
      (m) =>
        m.id === lookup.member.id ||
        (m.memberCode &&
          lookup.member.memberCode &&
          m.memberCode.toLowerCase() === lookup.member.memberCode.toLowerCase())
    );
    if (alreadyExists) {
      return { ok: false, message: 'This family member is already connected.' };
    }

    const connectedMember = {
      ...lookup.member,
      relationship: relationship?.trim() || lookup.member.relationship || 'Family',
    };
    const evalRes = evaluateMemberRisk(connectedMember);
    const enriched = {
      ...connectedMember,
      riskLevel: evalRes.riskLevel,
      riskReasons: evalRes.reasons,
      urgentSos: evalRes.urgentSos,
    };

    const next = sortFamilyMembers([...currentMembers, enriched]);
    saveFamilyMembersCache(next);
    return { ok: true, member: enriched, members: next };
  },

  updateFamilyMembersState(members) {
    const evaluated = sortFamilyMembers(
      members.map((m) => {
        const evalRes = evaluateMemberRisk(m);
        return {
          ...m,
          riskLevel: evalRes.riskLevel,
          riskReasons: evalRes.reasons,
          urgentSos: evalRes.urgentSos,
        };
      })
    );
    saveFamilyMembersCache(evaluated);
    return evaluated;
  },

  analyzeSymptom(member, symptomInput) {
    return analyzeSymptomsClinically(member, symptomInput);
  },

  getRemedies(member) {
    return getSafeHomeRemedies(member);
  },

  getExercises(member) {
    return getSafeExercises(member);
  },

  persistNotifications(items) {
    saveNotificationsCache(items);
  },
};
