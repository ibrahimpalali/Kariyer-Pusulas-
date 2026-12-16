import { CVData } from '../types/cv';
import {
  TARGET_ROLE_PROFILES,
  TargetRoleProfile,
} from '../components/SkillGapAnalysisCard';

export interface TargetRoleMatchResult {
  overallMatchPct: number;
  skillScore: number;
  experienceScore: number;
  profileScore: number;
  matchedSkillsCount: number;
  totalRequiredSkills: number;
  missingSkillNames: string[];
  readinessLabel: string;
  readinessTone: 'emerald' | 'indigo' | 'amber';
  nextGainHint: string;
  cvFingerprint: {
    skillCount: number;
    skillNames: string[];
    experienceCount: number;
    experienceSignature: string;
    certificateCount: number;
    projectCount: number;
    summaryLength: number;
  };
}

export function normalizeTurkishText(str: string): string {
  return (str || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

export function inferTargetRoleId(careerGoal: string, sector: string): string {
  const g = normalizeTurkishText(careerGoal);
  if (g.includes('dis hekim') || g.includes('ortodont') || g.includes('dentist'))
    return 'dentist-clinical';
  if (g.includes('psikolog') || g.includes('terapist') || g.includes('pdr'))
    return 'psychologist-therapist';
  if (g.includes('diyetisyen') || g.includes('beslenme'))
    return 'dietitian-nutrition';
  if (g.includes('fizyoterap') || g.includes('rehabilitasyon'))
    return 'physio-rehab';
  if (g.includes('veteriner')) return 'veterinary-doctor';
  if (
    g.includes('doktor') ||
    g.includes('hekim') ||
    g.includes('hemsire') ||
    g.includes('eczaci') ||
    g.includes('saglik')
  )
    return 'healthcare-clinical';
  if (g.includes('mimar') || g.includes('ic mimar') || g.includes('revit') || g.includes('bim'))
    return 'architect-interior';
  if (g.includes('insaat') || g.includes('santiye') || g.includes('hakedis'))
    return 'civil-site-eng';
  if (g.includes('plc') || g.includes('scada') || g.includes('otomasyon') || g.includes('elektrik'))
    return 'electrical-automation';
  if (g.includes('gida') || g.includes('ziraat') || g.includes('tarim'))
    return 'food-agri-eng';
  if (g.includes('devops') || g.includes('kubernetes') || g.includes('bulut') || g.includes('cloud') || g.includes('sre'))
    return 'devops-cloud';
  if (g.includes('qa') || g.includes('test otomasyon') || g.includes('sdet') || g.includes('istqb'))
    return 'qa-automation';
  if (g.includes('siber') || g.includes('pentest') || g.includes('soc') || g.includes('guvenlik analist'))
    return 'cybersecurity-analyst';
  if (g.includes('frontend') || g.includes('on yuz') || g.includes('arayuz'))
    return 'frontend-dev';
  if (g.includes('backend') || g.includes('arka yuz')) return 'backend-dev';
  if (
    g.includes('full-stack') ||
    g.includes('fullstack') ||
    g.includes('yazilim')
  )
    return 'fullstack-dev';
  if (
    g.includes('veri') ||
    g.includes('data') ||
    g.includes('analist') ||
    g.includes('bi')
  )
    return 'data-analyst';
  if (
    g.includes('yapay zeka') ||
    g.includes('makine ogrenme') ||
    g.includes('ai') ||
    g.includes('ml')
  )
    return 'ai-ml-eng';
  if (g.includes('video') || g.includes('kurgu') || g.includes('motion') || g.includes('produksiyon'))
    return 'video-motion';
  if (g.includes('sosyal medya') || g.includes('pr') || g.includes('kurumsal iletisim') || g.includes('editor'))
    return 'social-media-pr';
  if (
    g.includes('tasarim') ||
    g.includes('ui') ||
    g.includes('ux') ||
    g.includes('grafik')
  )
    return 'ui-ux-designer';
  if (g.includes('avukat') || g.includes('hukuk') || g.includes('uyum') || g.includes('compliance'))
    return 'legal-compliance';
  if (g.includes('smmm') || g.includes('muhasebe') || g.includes('mali musavir'))
    return 'accounting-smmm';
  if (g.includes('finans') || g.includes('denetim') || g.includes('banka') || g.includes('sigorta') || g.includes('aktuerya'))
    return 'finance-analyst';
  if (g.includes('gayrimenkul') || g.includes('emlak') || g.includes('magaza') || g.includes('perakende'))
    return 'real-estate-retail';
  if (g.includes('musteri basari') || g.includes('customer success') || g.includes('csm') || g.includes('cagri merkezi'))
    return 'customer-success';
  if (g.includes('b2b') || g.includes('satis') || g.includes('key account'))
    return 'b2b-sales';
  if (g.includes('pazarlama') || g.includes('marketing') || g.includes('e-ticaret'))
    return 'digital-marketing';
  if (g.includes('insan kaynaklari') || g.includes('hrbp') || g.includes('ise alim') || g.includes('bordro'))
    return 'hr-talent';
  if (g.includes('ogretmen') || g.includes('okul oncesi') || g.includes('egitmen') || g.includes('l&d'))
    return 'education-teacher';
  if (g.includes('lojistik') || g.includes('tedarik') || g.includes('dis ticaret') || g.includes('isg'))
    return 'supply-chain-hse';
  if (g.includes('chef') || g.includes('asci') || g.includes('otel') || g.includes('kabin') || g.includes('pilot') || g.includes('ucak bakim') || g.includes('turizm'))
    return 'tourism-gastronomy';
  if (g.includes('antrenor') || g.includes('fitness') || g.includes('cnc') || g.includes('tekniker') || g.includes('estetisyen') || g.includes('guzellik'))
    return 'sports-beauty-tech';
  if (
    g.includes('urun') ||
    g.includes('product') ||
    g.includes('is gelistirme')
  )
    return 'product-manager';
  if (
    g.includes('savunma') ||
    g.includes('havacilik') ||
    g.includes('gomulu')
  )
    return 'defense-rnd';
  if (
    g.includes('makine') ||
    g.includes('uretim') ||
    g.includes('endustri') ||
    g.includes('muhendis')
  )
    return 'mech-prod-eng';

  const bySector = TARGET_ROLE_PROFILES.find((r) => r.sector === sector);
  return bySector ? bySector.id : TARGET_ROLE_PROFILES[0].id;
}

export function getTargetRoleById(roleId: string): TargetRoleProfile {
  return (
    TARGET_ROLE_PROFILES.find((r) => r.id === roleId) ||
    TARGET_ROLE_PROFILES[0]
  );
}

/**
 * Computes a deterministic, live 0-100% compatibility score between the user's
 * current CVData and the selected target role + career goal.
 * Reacts immediately to every skill addition/removal, experience update/addition,
 * project update, certificate addition, or summary edit.
 */
export function computeTargetRoleMatch(
  cvData: CVData,
  role: TargetRoleProfile,
  careerGoal: string
): TargetRoleMatchResult {
  const rawSkills = cvData.skills
    .flatMap((g) => g.items)
    .map((s) => s.trim())
    .filter(Boolean);

  const skillsCorpus = normalizeTurkishText(rawSkills.join(' | '));
  const experienceCorpus = normalizeTurkishText(
    cvData.experience
      .map((e) => `${e.role} ${e.company} ${e.type} ${e.description}`)
      .join(' | ')
  );
  const projectCorpus = normalizeTurkishText(
    cvData.projects
      .map((p) => `${p.name} ${p.role} ${p.technologies} ${p.description}`)
      .join(' | ')
  );
  const certCorpus = normalizeTurkishText(
    cvData.certificates
      .filter((c) => c.included !== false)
      .map((c) => `${c.name} ${c.issuer}`)
      .join(' | ')
  );
  const fullContextCorpus = normalizeTurkishText(
    [
      experienceCorpus,
      projectCorpus,
      certCorpus,
      ...cvData.education.map((ed) => `${ed.department} ${ed.coursework}`),
      ...cvData.languages.map((l) => `${l.language} ${l.proficiency}`),
      cvData.summary,
      cvData.personal.title,
    ].join(' | ')
  );

  // 1. Weighted Skill Match (50% weight in overall score)
  let totalWeight = 0;
  let earnedWeight = 0;
  let matchedSkillsCount = 0;
  const missingSkillNames: string[] = [];
  const allRoleKeywords: string[] = [];

  for (const req of role.requirements) {
    const weight =
      req.importance === 'Zorunlu'
        ? 3
        : req.importance === 'Öncelikli'
        ? 2
        : 1;
    totalWeight += weight;
    allRoleKeywords.push(...req.keywords);

    const normReqName = normalizeTurkishText(req.name);
    const inSkills =
      skillsCorpus.includes(normReqName) ||
      req.keywords.some((kw) => skillsCorpus.includes(normalizeTurkishText(kw)));
    const inContext = req.keywords.some((kw) =>
      fullContextCorpus.includes(normalizeTurkishText(kw))
    );

    if (inSkills && inContext) {
      // Strongest signal: skill listed AND demonstrated in experience/projects/certs
      earnedWeight += weight;
      matchedSkillsCount += 1;
    } else if (inSkills) {
      // Listed in skills section
      earnedWeight += weight * 0.9;
      matchedSkillsCount += 1;
    } else if (inContext) {
      // Mentioned in experience/project/education
      earnedWeight += weight * 0.78;
      matchedSkillsCount += 1;
    } else {
      missingSkillNames.push(req.name);
    }
  }

  // Small extra credit for general skill breadth (up to +6 pts inside skillScore)
  const breadthBonus = Math.min(6, Math.floor(rawSkills.length * 0.75));
  const rawSkillPct =
    totalWeight > 0 ? (earnedWeight / totalWeight) * 94 + breadthBonus : 0;
  const skillScore = Math.min(100, Math.round(rawSkillPct));

  // 2. Experience & Project Depth + Relevance (30% weight in overall score)
  const validExperiences = cvData.experience.filter(
    (e) => e.company.trim() || e.role.trim() || e.description.trim()
  );
  const validProjects = cvData.projects.filter(
    (p) => p.name.trim() || p.description.trim()
  );

  const uniqueKeywords = Array.from(
    new Set([
      ...allRoleKeywords.map((k) => normalizeTurkishText(k)),
      ...normalizeTurkishText(careerGoal)
        .split(/[\s,/&-]+/)
        .filter((t) => t.length >= 3),
    ])
  );

  // Base experience quantity (up to 38 pts)
  const expCountPts = Math.min(38, validExperiences.length * 16);
  // Experience description quality & measurable metrics (up to 28 pts)
  let expQualityPts = 0;
  for (const exp of validExperiences) {
    const descLen = exp.description.trim().length;
    if (descLen >= 30) expQualityPts += 6;
    if (descLen >= 100) expQualityPts += 5;
    if (/\d+%|\+\d+|\d+\s*(kullanıcı|proje|müşteri|ekip|saat|ay|yıl|tl|usd)/i.test(exp.description)) {
      expQualityPts += 5;
    }
  }
  expQualityPts = Math.min(28, expQualityPts);

  // Keyword relevance inside experience + projects (up to 22 pts)
  const expProjText = `${experienceCorpus} ${projectCorpus}`;
  const expKeywordHits = uniqueKeywords.filter(
    (kw) => kw.length >= 2 && expProjText.includes(kw)
  ).length;
  const expRelevancePts = Math.min(22, expKeywordHits * 4);

  // Project depth bonus (up to 12 pts)
  const projectPts = Math.min(
    12,
    validProjects.reduce(
      (acc, p) => acc + (p.description.trim().length >= 30 ? 6 : 4),
      0
    )
  );

  const experienceScore = Math.min(
    100,
    Math.round(expCountPts + expQualityPts + expRelevancePts + projectPts)
  );

  // 3. Certificates, Summary & Profile Readiness (20% weight in overall score)
  const activeCerts = cvData.certificates.filter(
    (c) => c.included !== false && c.name.trim()
  );
  const certPts = Math.min(35, activeCerts.length * 14);

  const summaryTrimmed = cvData.summary.trim();
  const summaryPts =
    summaryTrimmed.length >= 120
      ? 25
      : summaryTrimmed.length >= 50
      ? 16
      : summaryTrimmed.length > 0
      ? 8
      : 0;

  const titleNorm = normalizeTurkishText(cvData.personal.title);
  const roleTokens = normalizeTurkishText(role.title)
    .split(/[\s,/()&-]+/)
    .filter((t) => t.length >= 3);
  const titleAligned = roleTokens.some((tok) => titleNorm.includes(tok));
  const titlePts = titleAligned ? 18 : titleNorm.length >= 4 ? 9 : 0;

  const langPts = Math.min(12, cvData.languages.filter((l) => l.language.trim()).length * 6);
  const eduPts = cvData.education.some((ed) => ed.school.trim()) ? 10 : 0;

  const profileScore = Math.min(
    100,
    Math.round(certPts + summaryPts + titlePts + langPts + eduPts)
  );

  // Weighted Total Compatibility Percentage
  const overallMatchPct = Math.min(
    100,
    Math.max(
      0,
      Math.round(skillScore * 0.5 + experienceScore * 0.3 + profileScore * 0.2)
    )
  );

  const readinessTone: TargetRoleMatchResult['readinessTone'] =
    overallMatchPct >= 75
      ? 'emerald'
      : overallMatchPct >= 45
      ? 'indigo'
      : 'amber';

  const readinessLabel =
    overallMatchPct >= 85
      ? 'Başvuruya Hazır'
      : overallMatchPct >= 70
      ? 'Güçlü Pozisyon Uyumu'
      : overallMatchPct >= 45
      ? 'Gelişim Aşamasında'
      : 'Temel Hazırlık Gerekli';

  let nextGainHint =
    'Hedef pozisyon için CV uyumunuz yüksek; mülakat hazırlığına geçebilirsiniz.';
  if (missingSkillNames.length > 0 && skillScore <= experienceScore) {
    nextGainHint = `"${missingSkillNames[0]}" becerisini eklemek uyum yüzdenizi doğrudan artırır.`;
  } else if (experienceScore < 70) {
    nextGainHint =
      'Deneyim açıklamalarına ölçülebilir sonuçlar veya hedef pozisyon anahtar kelimeleri ekleyin.';
  } else if (profileScore < 75) {
    nextGainHint =
      'Hedef pozisyona uygun bir sertifika veya özet güncellemesi puanınızı yukarı taşır.';
  }

  const experienceSignature = cvData.experience
    .map((e) => `${e.id}:${e.role.trim()}|${e.company.trim()}|${e.description.trim()}`)
    .join(';;');

  return {
    overallMatchPct,
    skillScore,
    experienceScore,
    profileScore,
    matchedSkillsCount,
    totalRequiredSkills: role.requirements.length,
    missingSkillNames,
    readinessLabel,
    readinessTone,
    nextGainHint,
    cvFingerprint: {
      skillCount: rawSkills.length,
      skillNames: rawSkills,
      experienceCount: validExperiences.length,
      experienceSignature,
      certificateCount: activeCerts.length,
      projectCount: validProjects.length,
      summaryLength: summaryTrimmed.length,
    },
  };
}
