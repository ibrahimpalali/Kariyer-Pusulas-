import { ATSRadarIssue, ATSRadarReport, CVData } from '../types/cv';

const PASSIVE_VERBS_TR = [
  'yaptım',
  'ettim',
  'çalıştım',
  'yardım ettim',
  'yardımcı oldum',
  'görev aldım',
  'destek verdim',
  'bulundum',
  'ilgilendim',
  'sorumluydum',
  'katıldım',
  'uğraştım',
];

const PASSIVE_VERBS_EN = [
  'helped with',
  'worked on',
  'responsible for',
  'assisted with',
  'duties included',
  'participated in',
  'tried to',
  'did some',
];

const STRONG_VERBS_REGEX =
  /\b(geliştirdim|tasarladım|optimize|artırdım|azalttım|yönettim|kurdum|oluşturdum|analiz|otomatize|yayınladım|liderlik|iyileştirdim|built|designed|developed|led|optimized|increased|reduced|launched|engineered|implemented|automated|architected|delivered)\b/i;

const METRIC_REGEX =
  /(%\s*\d+|\d+\s*%|\d+\+|\b\d+[.,]?\d*\s*(kişi|kullanıcı|müşteri|proje|saat|gün|hafta|ay|yıl|tl|usd|eur|kat|x|k|m|ms|sn|saniye|dakika|users|clients|projects|hours|days|months|percent|x\b))/i;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function findPassiveVerbs(text: string): string[] {
  const lower = text.toLocaleLowerCase('tr-TR');
  const found: string[] = [];
  for (const verb of [...PASSIVE_VERBS_TR, ...PASSIVE_VERBS_EN]) {
    if (lower.includes(verb)) {
      found.push(verb);
    }
  }
  return Array.from(new Set(found));
}

function hasFormattingGlitches(text: string): boolean {
  return /\s{2,}/.test(text) || /[.,;:!?][^\s\d.,;:!?)"']/.test(text);
}

function cleanFormattingText(text: string): string {
  return text
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/([.,;:!?])([A-Za-zÇĞİÖŞÜçğıöşü])/g, '$1 $2')
    .replace(/\s+\n/g, '\n')
    .trim();
}

export function analyzeCVForATSRadar(
  data: CVData,
  page1FillPercent: number,
  isOverflowAdjusted = false
): ATSRadarReport {
  const issues: ATSRadarIssue[] = [];
  const passedChecks: string[] = [];

  // 1. Contact Completeness Score (0 - 100)
  let contactScore = 100;
  const p = data.personal;

  if (!p.fullName?.trim() || p.fullName.trim().split(/\s+/).length < 2) {
    contactScore -= 25;
    issues.push({
      id: 'contact-name',
      severity: 'critical',
      category: 'contact',
      title: 'Ad Soyad Eksik veya Tek Kelime',
      detail: 'İK ve ATS sistemlerinin profilinizi doğru eşleştirmesi için tam ad ve soyadınızı yazın.',
      targetPath: { section: 'personal' },
    });
  } else {
    passedChecks.push('Tam Ad Soyad bilgisi mevcut');
  }

  if (!p.email?.trim() || !EMAIL_REGEX.test(p.email.trim())) {
    contactScore -= 25;
    issues.push({
      id: 'contact-email',
      severity: 'critical',
      category: 'contact',
      title: 'Geçerli E-posta Adresi Eksik',
      detail: 'Profesyonel ve geçerli bir e-posta adresi (ör. ad.soyad@domain.com) ekleyin.',
      targetPath: { section: 'personal' },
    });
  } else {
    passedChecks.push('Geçerli e-posta formatı doğrulandı');
  }

  if (!p.phone?.trim() || p.phone.replace(/\D/g, '').length < 10) {
    contactScore -= 20;
    issues.push({
      id: 'contact-phone',
      severity: 'warning',
      category: 'contact',
      title: 'Telefon Numarası Eksik veya Kısa',
      detail: 'İK uzmanlarının mülakat daveti için ulaşabileceği en az 10 haneli bir numara ekleyin.',
      targetPath: { section: 'personal' },
    });
  } else {
    passedChecks.push('İletişim telefonu eksiksiz');
  }

  if (!p.location?.trim()) {
    contactScore -= 10;
    issues.push({
      id: 'contact-location',
      severity: 'tip',
      category: 'contact',
      title: 'Şehir / Konum Bilgisi Eksik',
      detail: 'Hibrit veya ofis rolleri için şehir/ülke (örn. İstanbul, Türkiye) belirtmeniz ATS filtrelerinde avantaj sağlar.',
      targetPath: { section: 'personal' },
    });
  }

  if (!p.linkedin?.trim() && !p.github?.trim() && !p.website?.trim()) {
    contactScore -= 20;
    issues.push({
      id: 'contact-links',
      severity: 'warning',
      category: 'contact',
      title: 'Dijital Profil Bağlantısı (LinkedIn / GitHub) Yok',
      detail: 'En az bir LinkedIn, GitHub veya portfolyo bağlantısı eklemeniz güvenilirliği ve geri dönüş oranını artırır.',
      targetPath: { section: 'personal' },
    });
  } else {
    passedChecks.push('Dijital portfolyo / LinkedIn bağlantısı tanımlı');
  }

  contactScore = Math.max(0, contactScore);

  // 2. Passive Verbs & Action Language Score (0 - 100)
  let actionScore = 100;
  let totalPassiveHits = 0;

  if (data.summary?.trim()) {
    const passiveInSummary = findPassiveVerbs(data.summary);
    if (passiveInSummary.length > 0) {
      totalPassiveHits += passiveInSummary.length;
      actionScore -= 15;
      issues.push({
        id: 'passive-summary',
        severity: 'warning',
        category: 'passive_verb',
        title: `Profil Özetinde Pasif/Zayıf Fiil: "${passiveInSummary.slice(0, 3).join(', ')}"`,
        detail:
          'Zayıf ifadeler yerine "geliştirdim, tasarladım, optimize ettim, liderlik ettim" gibi güçlü aksiyon fiilleri kullanın.',
        targetPath: {
          section: 'summary',
          originalText: data.summary,
        },
        canAutoFix: true,
      });
    }
  } else if (data.visibleSections.summary) {
    actionScore -= 15;
    issues.push({
      id: 'missing-summary',
      severity: 'warning',
      category: 'passive_verb',
      title: 'Profil Özeti Boş',
      detail: '2-3 cümlelik güçlü bir profil özeti İK taramasında ilk 6 saniyede dikkat çekmenizi sağlar.',
      targetPath: { section: 'summary' },
    });
  }

  data.experience.forEach((exp) => {
    if (!exp.description?.trim()) return;
    const found = findPassiveVerbs(exp.description);
    if (found.length > 0) {
      totalPassiveHits += found.length;
      actionScore -= 18;
      issues.push({
        id: `passive-exp-${exp.id}`,
        severity: 'warning',
        category: 'passive_verb',
        title: `Deneyimde Pasif İfade (${exp.company || exp.role}): "${found.slice(0, 3).join(', ')}"`,
        detail:
          'Pasif ifadeler yerine aksiyon + etki odaklı fiiller kullanmak ATS ve İK puanını belirgin şekilde yükseltir.',
        targetPath: {
          section: 'experience',
          itemId: exp.id,
          originalText: exp.description,
        },
        canAutoFix: true,
      });
    }
  });

  data.projects.forEach((proj) => {
    if (!proj.description?.trim()) return;
    const found = findPassiveVerbs(proj.description);
    if (found.length > 0) {
      totalPassiveHits += found.length;
      actionScore -= 14;
      issues.push({
        id: `passive-proj-${proj.id}`,
        severity: 'warning',
        category: 'passive_verb',
        title: `Projede Pasif İfade (${proj.name}): "${found.slice(0, 3).join(', ')}"`,
        detail:
          'Proje çıktılarınızı "geliştirdim, mimarisini kurdum, %X hızlandırdım" gibi aktif fiillerle yeniden yazın.',
        targetPath: {
          section: 'projects',
          itemId: proj.id,
          originalText: proj.description,
        },
        canAutoFix: true,
      });
    }
  });

  const combinedBody = [
    data.summary,
    ...data.experience.map((e) => e.description),
    ...data.projects.map((pr) => pr.description),
  ].join('\n');

  if (!combinedBody.trim()) {
    actionScore = 0;
    issues.push({
      id: 'action-empty-content',
      severity: 'critical',
      category: 'passive_verb',
      title: 'Profil Özeti veya Deneyim Metni Bulunmuyor',
      detail:
        'ATS değerlendirmesi için özet, deneyim veya proje açıklamalarınızı güçlü aksiyon fiilleriyle doldurun.',
    });
  } else if (totalPassiveHits === 0 && STRONG_VERBS_REGEX.test(combinedBody)) {
    passedChecks.push('Güçlü aksiyon fiilleri kullanımı tespit edildi');
  }
  actionScore = Math.max(0, Math.min(100, actionScore));

  // 3. Measurable Metrics Score (0 - 100)
  let metricsScore = 100;
  const expAndProjCount = data.experience.length + data.projects.length;
  let itemsWithMetrics = 0;

  data.experience.forEach((exp) => {
    if (exp.description?.trim()) {
      if (METRIC_REGEX.test(exp.description)) {
        itemsWithMetrics++;
      } else {
        metricsScore -= 20;
        issues.push({
          id: `metric-exp-${exp.id}`,
          severity: 'warning',
          category: 'metrics',
          title: `Ölçülebilir Metrik Eksik: ${exp.role || exp.company}`,
          detail:
            'Deneyim açıklamanızda sayısal sonuç (%, süre kazanımı, kullanıcı/ekip sayısı, bütçe vb.) bulunmuyor. Tek tıkla güçlendirebilirsiniz.',
          targetPath: {
            section: 'experience',
            itemId: exp.id,
            originalText: exp.description,
          },
          canAutoFix: true,
        });
      }
    }
  });

  data.projects.forEach((proj) => {
    if (proj.description?.trim()) {
      if (METRIC_REGEX.test(proj.description)) {
        itemsWithMetrics++;
      } else {
        metricsScore -= 15;
        issues.push({
          id: `metric-proj-${proj.id}`,
          severity: 'tip',
          category: 'metrics',
          title: `Projede Sayısal Çıktı Eklenebilir: ${proj.name}`,
          detail:
            'Performans artışı, kullanıcı sayısı veya kapsam verisi eklemek projenin etkisini somutlaştırır.',
          targetPath: {
            section: 'projects',
            itemId: proj.id,
            originalText: proj.description,
          },
          canAutoFix: true,
        });
      }
    }
  });

  if (expAndProjCount === 0) {
    metricsScore = 45;
    issues.push({
      id: 'metric-no-items',
      severity: 'critical',
      category: 'metrics',
      title: 'Deneyim veya Proje Maddesi Bulunmuyor',
      detail: 'En az 1 staj/iş deneyimi veya uygulamalı okul/kişisel proje ekleyin.',
    });
  } else if (itemsWithMetrics >= Math.ceil(expAndProjCount * 0.6)) {
    passedChecks.push('Ölçülebilir sayısal başarı metrikleri kullanılmış');
  }
  metricsScore = Math.max(0, Math.min(100, metricsScore));

  // 4. Formatting & Spelling Hygiene Score (0 - 100)
  let formattingScore = 100;

  if (data.summary && hasFormattingGlitches(data.summary)) {
    formattingScore -= 15;
    issues.push({
      id: 'format-summary',
      severity: 'tip',
      category: 'spelling_format',
      title: 'Profil Özetinde Çift Boşluk veya Noktalama Boşluğu Hatası',
      detail: 'Noktalama işaretlerinden sonra eksik boşluk veya ardışık çift boşluk tespit edildi.',
      targetPath: {
        section: 'summary',
        originalText: data.summary,
      },
      canAutoFix: true,
      localFixValue: cleanFormattingText(data.summary),
    });
  }

  data.experience.forEach((exp) => {
    if (exp.description && hasFormattingGlitches(exp.description)) {
      formattingScore -= 15;
      issues.push({
        id: `format-exp-${exp.id}`,
        severity: 'tip',
        category: 'spelling_format',
        title: `Yazım/Boşluk Düzeni Hatası (${exp.company || exp.role})`,
        detail: 'Çift boşluk veya noktalama sonrası bitişik yazım bulundu. Tek tıkla temizleyebilirsiniz.',
        targetPath: {
          section: 'experience',
          itemId: exp.id,
          originalText: exp.description,
        },
        canAutoFix: true,
        localFixValue: cleanFormattingText(exp.description),
      });
    }
  });

  data.projects.forEach((proj) => {
    if (proj.description && hasFormattingGlitches(proj.description)) {
      formattingScore -= 12;
      issues.push({
        id: `format-proj-${proj.id}`,
        severity: 'tip',
        category: 'spelling_format',
        title: `Yazım/Boşluk Düzeni Hatası (${proj.name})`,
        detail: 'Çift boşluk veya bitişik noktalama bulundu. Tek tıkla temizleyebilirsiniz.',
        targetPath: {
          section: 'projects',
          itemId: proj.id,
          originalText: proj.description,
        },
        canAutoFix: true,
        localFixValue: cleanFormattingText(proj.description),
      });
    }
  });

  const totalSkills = data.skills.reduce(
    (acc, g) => acc + g.items.filter((i) => i.trim().length > 0).length,
    0
  );
  if (totalSkills < 4) {
    formattingScore -= 20;
    issues.push({
      id: 'format-few-skills',
      severity: 'warning',
      category: 'spelling_format',
      title: 'Beceri / Anahtar Kelime Sayısı Düşük',
      detail: 'ATS taramalarında eşleşme oranını artırmak için en az 6-10 arası spesifik teknik/mesleki beceri ekleyin.',
    });
  } else {
    passedChecks.push(`${totalSkills} adet yapılandırılmış beceri anahtar kelimesi tanımlı`);
  }

  if (formattingScore >= 90) {
    passedChecks.push('Noktalama ve metin biçimlendirme düzeni temiz');
  }
  formattingScore = Math.max(0, Math.min(100, formattingScore));

  // 5. A4 Density Balance Score (0 - 100)
  let densityScore = 100;
  if (page1FillPercent < 42) {
    densityScore = 62;
    issues.push({
      id: 'density-sparse',
      severity: 'warning',
      category: 'density',
      title: `A4 Sayfası Fazla Boş (%${page1FillPercent} Dolu)`,
      detail: 'CV sayfasının yarısından fazlası boş görünüyor. Proje, sertifika veya ilgili dersler ekleyerek A4 dengesini %65-%92 aralığına taşıyın.',
    });
  } else if (isOverflowAdjusted || page1FillPercent > 98) {
    densityScore = 76;
    issues.push({
      id: 'density-dense',
      severity: 'tip',
      category: 'density',
      title: `A4 Yoğunluğu Çok Yüksek (%${page1FillPercent} Dolu)`,
      detail: 'İçerik 1. A4 sınırını zorluyor. En alakalı maddeleri ön plana çıkarıp gereksiz uzun cümleleri kısaltmak okunabilirliği artırır.',
    });
  } else {
    passedChecks.push(`A4 doluluk ve boşluk dengesi ideal (%${page1FillPercent})`);
  }

  const isCompletelyEmptyCV =
    !p.fullName?.trim() &&
    !p.email?.trim() &&
    !combinedBody.trim() &&
    totalSkills === 0 &&
    data.education.length === 0 &&
    data.experience.length === 0 &&
    data.projects.length === 0;

  if (isCompletelyEmptyCV) {
    metricsScore = 0;
    formattingScore = 0;
    densityScore = 0;
  }

  const overallScore = Math.round(
    contactScore * 0.24 +
      actionScore * 0.22 +
      metricsScore * 0.22 +
      formattingScore * 0.16 +
      densityScore * 0.16
  );

  let statusLabel = 'Güçlü ATS Hazırlığı';
  if (overallScore < 55) {
    statusLabel = 'Kritik İyileştirme Gerekli';
  } else if (overallScore < 75) {
    statusLabel = 'Geliştirilebilir';
  } else if (overallScore >= 90) {
    statusLabel = 'Mükemmel — Gönderime Hazır';
  }

  // Sort issues by severity: critical -> warning -> tip
  const severityWeight = { critical: 0, warning: 1, tip: 2 };
  issues.sort((a, b) => severityWeight[a.severity] - severityWeight[b.severity]);

  return {
    overallScore,
    statusLabel,
    categoryScores: {
      contact: contactScore,
      actionVerbs: actionScore,
      metrics: metricsScore,
      formatting: formattingScore,
      density: densityScore,
    },
    issues,
    passedChecks,
  };
}
