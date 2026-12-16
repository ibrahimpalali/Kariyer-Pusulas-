import { CVData, CVLanguage } from '../types/cv';

export type HRScenarioId =
  | 'thank_you'
  | 'reschedule'
  | 'linkedin_connect'
  | 'rejection_reply'
  | 'follow_up';

export type HRToneId = 'formal' | 'warm' | 'concise';

export interface HRScenarioMeta {
  id: HRScenarioId;
  shortLabel: string;
  title: string;
  description: string;
  timingTip: string;
  hrTip: string;
  hasSubject: boolean;
  maxChars?: number;
}

export interface HRPersonalizationContext {
  recruiterName: string;
  recruiterEmail: string;
  companyName: string;
  positionTitle: string;
  interviewDate: string;
  proposedSlots: string;
  rescheduleReason: string;
  discussedTopic: string;
  appliedDate: string;
  askFeedback: boolean;
  linkedinContext: string;
}

export interface ExtractedCVSignals {
  fullName: string;
  roleTitle: string;
  email: string;
  phone: string;
  linkedin: string;
  portfolio: string;
  schoolSummary: string;
  latestExperience: string;
  highlightProject: string;
  topSkills: string[];
}

export interface GeneratedHRMessage {
  subject: string;
  body: string;
}

export const HR_SCENARIOS: HRScenarioMeta[] = [
  {
    id: 'thank_you',
    shortLabel: 'Mülakat Teşekkür',
    title: 'Mülakat Sonrası Teşekkür Maili',
    description:
      'Görüşme sonrası ilginizi tazeleyin, konuşulan kilit konuya atıf yapın ve pozisyona uygunluğunuzu hatırlatın.',
    timingTip: 'Mülakattan sonraki 2 ile 24 saat içinde gönderin.',
    hrTip:
      'Görüşmede konuşulan spesifik bir proje veya ekip hedefinden tek cümleyle bahsetmek adayların %80’inden ayrışmanızı sağlar.',
    hasSubject: true,
  },
  {
    id: 'reschedule',
    shortLabel: 'Mülakat Erteleme',
    title: 'Mülakat Erteleme / Tarih Değişikliği Maili',
    description:
      'Zorunlu bir çakışma durumunda nezaketi bozmadan en az 2 alternatif gün ve saat önerin.',
    timingTip: 'Mümkünse görüşmeden en az 24 saat önce iletin.',
    hrTip:
      'Detaylı mazeret anlatmak yerine kısa ve profesyonel bir gerekçe sunup hemen 2-3 net alternatif saat vermek İK ekibinin işini kolaylaştırır.',
    hasSubject: true,
  },
  {
    id: 'linkedin_connect',
    shortLabel: 'LinkedIn Bağlantı',
    title: 'LinkedIn İK Bağlantı Talebi Notu',
    description:
      '300 karakter sınırına tam uyumlu, İK veya ekip liderinin kabul etme oranını artıran hedefli bağlantı notu.',
    timingTip: 'Başvuru yaptıktan hemen sonra veya ilan incelediğiniz gün gönderin.',
    hrTip:
      'LinkedIn davet notları en fazla 300 karakterdir. Genel mesajlar yerine pozisyon adını ve tek bir güçlü becerinizi yazın.',
    hasSubject: false,
    maxChars: 300,
  },
  {
    id: 'rejection_reply',
    shortLabel: 'Ret Cevabı',
    title: 'Ret Bildirimine Profesyonel Cevap & Geri Bildirim',
    description:
      'Olumsuz dönüşü olgunlukla karşılayın, gelecekteki açık pozisyonlar için kapıyı açık tutun ve yapıcı geri bildirim isteyin.',
    timingTip: 'Ret e-postasını aldıktan sonraki 24–48 saat içinde yanıtlayın.',
    hrTip:
      'Ret mailine zarifçe dönen adaylar nadirdir; bu tutum İK uzmanlarının sizi yedek havuzda ve sonraki alımlarda hatırlamasını sağlar.',
    hasSubject: true,
  },
  {
    id: 'follow_up',
    shortLabel: 'Durum Takibi',
    title: 'Başvuru / Mülakat Durum Takip Maili (Follow-Up)',
    description:
      'Süreçten haber gelmediğinde baskı kurmadan nazikçe güncel durumu sorun ve motivasyonunuzu teyit edin.',
    timingTip: 'Verilen dönüş süresinden 3–5 iş günü sonra veya görüşmeden 7–10 gün sonra gönderin.',
    hrTip:
      'Kısa, pozitif ve çözüm odaklı bir takip maili; aceleci görünmeden pozisyona olan gerçek ilginizi gösterir.',
    hasSubject: true,
  },
];

export const HR_TONES: { id: HRToneId; label: string }[] = [
  { id: 'formal', label: 'Kurumsal / Resmi' },
  { id: 'warm', label: 'Samimi & Profesyonel' },
  { id: 'concise', label: 'Kısa & Öz' },
];

export function extractCVSignals(cvData: CVData): ExtractedCVSignals {
  const fullName = cvData.personal.fullName?.trim() || 'Ad Soyad';
  const roleTitle = cvData.personal.title?.trim() || '';
  const email = cvData.personal.email?.trim() || '';
  const phone = cvData.personal.phone?.trim() || '';
  const linkedin = cvData.personal.linkedin?.trim() || '';
  const portfolio =
    cvData.personal.website?.trim() || cvData.personal.github?.trim() || '';

  const firstEdu = cvData.education?.[0];
  const schoolSummary = firstEdu
    ? [firstEdu.school, firstEdu.department].filter(Boolean).join(' — ')
    : '';

  const firstExp = cvData.experience?.[0];
  const latestExperience = firstExp
    ? [firstExp.company, firstExp.role].filter(Boolean).join(' bünyesindeki ')
    : '';

  const firstProj = cvData.projects?.[0];
  const highlightProject = firstProj?.name?.trim() || '';

  const topSkills = (cvData.skills || [])
    .flatMap((group) => group.items || [])
    .map((item) => item?.trim())
    .filter((n): n is string => Boolean(n))
    .slice(0, 4);

  return {
    fullName,
    roleTitle,
    email,
    phone,
    linkedin,
    portfolio,
    schoolSummary,
    latestExperience,
    highlightProject,
    topSkills,
  };
}

function buildSignature(signals: ExtractedCVSignals, lang: CVLanguage): string {
  const lines: string[] = [signals.fullName];
  if (signals.roleTitle) lines.push(signals.roleTitle);
  const contactParts: string[] = [];
  if (signals.phone) contactParts.push(signals.phone);
  if (signals.email) contactParts.push(signals.email);
  if (contactParts.length > 0) lines.push(contactParts.join(' | '));
  if (signals.linkedin) {
    lines.push(
      lang === 'en' ? `LinkedIn: ${signals.linkedin}` : `LinkedIn: ${signals.linkedin}`
    );
  } else if (signals.portfolio) {
    lines.push(signals.portfolio);
  }
  return lines.join('\n');
}

function formatGreeting(
  recruiterName: string,
  lang: CVLanguage,
  tone: HRToneId
): string {
  const cleaned = recruiterName.trim();
  if (lang === 'en') {
    if (!cleaned) {
      return tone === 'formal' ? 'Dear Hiring Team,' : 'Hi Hiring Team,';
    }
    return tone === 'formal' ? `Dear ${cleaned},` : `Hi ${cleaned},`;
  }
  if (!cleaned) {
    return tone === 'formal'
      ? 'Sayın İnsan Kaynakları Ekibi,'
      : 'Merhaba İnsan Kaynakları Ekibi,';
  }
  return tone === 'formal' ? `Sayın ${cleaned},` : `Merhaba ${cleaned},`;
}

function formatSignOff(lang: CVLanguage, tone: HRToneId): string {
  if (lang === 'en') {
    if (tone === 'formal') return 'Sincerely,';
    if (tone === 'warm') return 'Warm regards,';
    return 'Best regards,';
  }
  if (tone === 'formal') return 'Saygılarımla,';
  if (tone === 'warm') return 'İyi çalışmalar ve sevgiler,';
  return 'Saygılarımla,';
}

function trimToMaxChars(text: string, maxChars: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxChars) return normalized;
  return `${normalized.slice(0, maxChars - 1).trimEnd()}…`;
}

export function generateHRMessage(params: {
  scenarioId: HRScenarioId;
  tone: HRToneId;
  language: CVLanguage;
  cvData: CVData;
  context: HRPersonalizationContext;
}): GeneratedHRMessage {
  const { scenarioId, tone, language, cvData, context } = params;
  const signals = extractCVSignals(cvData);

  const company =
    context.companyName.trim() ||
    (language === 'en' ? '[Company Name]' : '[Şirket Adı]');
  const position =
    context.positionTitle.trim() ||
    signals.roleTitle ||
    (language === 'en' ? '[Position Title]' : '[Pozisyon Adı]');
  const skillsText =
    signals.topSkills.length > 0
      ? signals.topSkills.slice(0, 3).join(', ')
      : language === 'en'
      ? 'relevant technical and analytical skills'
      : 'alanıma yönelik teknik ve analitik yetkinliklerim';
  const greeting = formatGreeting(context.recruiterName, language, tone);
  const signOff = formatSignOff(language, tone);
  const signature = buildSignature(signals, language);

  const topicRef = context.discussedTopic.trim();
  const interviewDate =
    context.interviewDate.trim() ||
    (language === 'en' ? '[Scheduled Date & Time]' : '[Planlanan Tarih ve Saat]');
  const proposedSlots =
    context.proposedSlots.trim() ||
    (language === 'en'
      ? 'Tuesday 10:00–13:00 or Wednesday 14:00–17:00'
      : 'Salı 10.00–13.00 veya Çarşamba 14.00–17.00');
  const rescheduleReason =
    context.rescheduleReason.trim() ||
    (language === 'en'
      ? 'an unavoidable academic/schedule conflict'
      : 'elimde olmayan bir program çakışması');
  const appliedDate =
    context.appliedDate.trim() ||
    (language === 'en' ? 'last week' : 'geçtiğimiz hafta');
  const linkedinContext = context.linkedinContext.trim();

  const backgroundHighlightTr = signals.highlightProject
    ? `${skillsText} becerilerim ve "${signals.highlightProject}" projem`
    : signals.latestExperience
    ? `${signals.latestExperience} deneyimim ve ${skillsText} yetkinliklerim`
    : signals.schoolSummary
    ? `${signals.schoolSummary} altyapım ve ${skillsText} yetkinliklerim`
    : `${skillsText} yetkinliklerim`;

  const backgroundHighlightEn = signals.highlightProject
    ? `my background in ${skillsText} and hands-on work on "${signals.highlightProject}"`
    : signals.schoolSummary
    ? `my ${signals.schoolSummary} foundation and skills in ${skillsText}`
    : `my skills in ${skillsText}`;

  // 1. MÜLAKAT TEŞEKKÜR MAİLİ
  if (scenarioId === 'thank_you') {
    if (language === 'en') {
      const subject = `Thank You — ${position} Interview (${signals.fullName})`;
      const topicSentence = topicRef
        ? `I particularly enjoyed discussing ${topicRef} and learning how the team approaches these challenges.`
        : `Learning more about ${company}'s goals and team culture further strengthened my enthusiasm for the role.`;

      if (tone === 'concise') {
        return {
          subject,
          body: `${greeting}\n\nThank you for taking the time to speak with me regarding the ${position} role at ${company}. ${topicSentence}\n\nI remain very excited about contributing with ${backgroundHighlightEn}. Please let me know if I can share any additional details.\n\n${signOff}\n${signature}`,
        };
      }

      if (tone === 'warm') {
        return {
          subject,
          body: `${greeting}\n\nThank you so much for the engaging conversation about the ${position} opportunity at ${company}. ${topicSentence}\n\nAfter our discussion, I feel even more confident that ${backgroundHighlightEn} align well with what your team is building. I would be thrilled to bring this energy and focus to ${company}.\n\nPlease feel free to reach out if there is anything else I can provide as you move forward.\n\n${signOff}\n${signature}`,
        };
      }

      return {
        subject,
        body: `${greeting}\n\nThank you for the opportunity to interview for the ${position} position at ${company}. I appreciated the time you dedicated to explaining the role's expectations and your team's priorities. ${topicSentence}\n\nOur conversation reinforced my strong interest in the position, and I believe ${backgroundHighlightEn} would enable me to add measurable value to your team from day one.\n\nShould you require any additional information or references, I would be glad to provide them promptly. I look forward to hearing about the next steps.\n\n${signOff}\n${signature}`,
      };
    }

    const subject = `Teşekkürler — ${position} Mülakatı (${signals.fullName})`;
    const topicSentenceTr = topicRef
      ? `Özellikle ${topicRef} üzerine paylaştığınız detaylar beni çok heyecanlandırdı.`
      : `${company} ekibinin hedefleri ve çalışma kültürü hakkında edindiğim bilgiler pozisyona olan ilgimi daha da artırdı.`;

    if (tone === 'concise') {
      return {
        subject,
        body: `${greeting}\n\n${company} bünyesindeki ${position} pozisyonu için gerçekleştirdiğimiz verimli görüşme ve ayırdığınız zaman için teşekkür ederim. ${topicSentenceTr}\n\n${backgroundHighlightTr} ile ekibinize somut değer katabileceğime inanıyorum. Süreçle ilgili ek bilgiye ihtiyaç duyarsanız memnuniyetle paylaşırım.\n\n${signOff}\n${signature}`,
      };
    }

    if (tone === 'warm') {
      return {
        subject,
        body: `${greeting}\n\n${company} ailesindeki ${position} pozisyonu için yaptığımız keyifli ve öğretici görüşme için çok teşekkür ederim. ${topicSentenceTr}\n\nGörüşmemiz sonrasında ${backgroundHighlightTr} ile ekibinizin hedeflerine uyum sağlayabileceğimi bir kez daha gördüm. Bu yolculuğun parçası olmayı gerçekten çok isterim.\n\nDeğerlendirme sürecinde paylaşmamı istediğiniz ek bir belge veya proje detayı olursa her zaman ulaşabilirsiniz.\n\n${signOff}\n${signature}`,
      };
    }

    return {
      subject,
      body: `${greeting}\n\n${company} bünyesindeki ${position} pozisyonu kapsamında gerçekleştirdiğimiz mülakat ve ayırdığınız değerli zaman için içtenlikle teşekkür ederim. ${topicSentenceTr}\n\nGörüşmemizde aktardığınız beklentiler doğrultusunda, ${backgroundHighlightTr} ile ekibinize kısa sürede ölçülebilir katkı sunabileceğime inanıyorum.\n\nSürecin sonraki adımlarında ek bilgi, portfolyo örneği veya referans talep etmeniz halinde memnuniyetle iletebilirim. Geri dönüşünüzü sabırsızlıkla bekliyorum.\n\n${signOff}\n${signature}`,
    };
  }

  // 2. MÜLAKAT ERTELEME MAİLİ
  if (scenarioId === 'reschedule') {
    if (language === 'en') {
      const subject = `Rescheduling Request — ${position} Interview (${signals.fullName})`;
      if (tone === 'concise') {
        return {
          subject,
          body: `${greeting}\n\nI am very much looking forward to our ${position} interview at ${company}. Unfortunately, due to ${rescheduleReason}, I need to kindly request rescheduling our session currently set for ${interviewDate}.\n\nI am available during ${proposedSlots}, or I am happy to adjust to another time that works best for your team. Apologies for the inconvenience.\n\n${signOff}\n${signature}`,
        };
      }
      if (tone === 'warm') {
        return {
          subject,
          body: `${greeting}\n\nThank you again for inviting me to interview for the ${position} role at ${company}—I have been genuinely looking forward to speaking with you.\n\nUnfortunately, ${rescheduleReason} has come up at the time of our scheduled interview (${interviewDate}). Would it be possible to move our conversation to a different slot?\n\nI am freely available on ${proposedSlots}, and I am also glad to coordinate around your calendar. I truly appreciate your flexibility and understanding.\n\n${signOff}\n${signature}`,
        };
      }
      return {
        subject,
        body: `${greeting}\n\nThank you for scheduling my interview for the ${position} position at ${company} on ${interviewDate}.\n\nDue to ${rescheduleReason}, I respectfully request to reschedule our meeting so that I can give our conversation my full attention. I apologize sincerely for any inconvenience this adjustment may cause.\n\nFor your convenience, I am available during ${proposedSlots}. Please let me know if any of these times suit your schedule, or suggest an alternative window.\n\n${signOff}\n${signature}`,
      };
    }

    const subject = `Mülakat Tarih Değişikliği Talebi — ${position} (${signals.fullName})`;
    if (tone === 'concise') {
      return {
        subject,
        body: `${greeting}\n\n${company} bünyesindeki ${position} pozisyonu için ${interviewDate} tarihine planlanan görüşmemizi sabırsızlıkla bekliyorum. Ancak ${rescheduleReason} nedeniyle görüşme saatimizi güncellemek için anlayışınızı rica ediyorum.\n\nSizin için uygunsa ${proposedSlots} aralıklarında müsaitim; farklı bir saat öneriniz olursa da memnuniyetle uyum sağlarım. Yaşattığım aksaklık için özür dilerim.\n\n${signOff}\n${signature}`,
      };
    }
    if (tone === 'warm') {
      return {
        subject,
        body: `${greeting}\n\n${company}’deki ${position} pozisyonu için davetiniz ve ilginiz için tekrar teşekkür ederim; görüşmemizi heyecanla bekliyorum.\n\nNe yazık ki ${interviewDate} tarihindeki görüşme saatimizle çakışan ${rescheduleReason} nedeniyle küçük bir tarih değişikliği rica etmek durumundayım. Görüşmemizi daha verimli geçirebilmem adına farklı bir zamana almamız mümkün müdür?\n\nTakviminize uyarsa ${proposedSlots} zaman aralıkları benim için tamamen uygundur. Anlayışınız ve esnekliğiniz için şimdiden çok teşekkür ederim.\n\n${signOff}\n${signature}`,
      };
    }
    return {
      subject,
      body: `${greeting}\n\n${company} bünyesindeki ${position} pozisyonu için ${interviewDate} tarihine planlanan mülakat davetiniz için teşekkür ederim.\n\n${rescheduleReason} sebebiyle mevcut görüşme saatimize katılmakta zorlanacağımı üzülerek bildirmek isterim. Görüşmemize tam odaklanabilmek adına randevumuzun uygun bir başka zamana ertelenmesini saygılarımla rica ederim.\n\nAlternatif olarak ${proposedSlots} tarih ve saat aralıklarında uygun olduğumu belirtmek isterim. Takviminize göre farklı bir saat iletmeniz halinde memnuniyetle uyum sağlayacağım. Anlayışınız için teşekkür ederim.\n\n${signOff}\n${signature}`,
    };
  }

  // 3. LINKEDIN BAĞLANTI TALEBİ (300 karakter limitine uyumlu)
  if (scenarioId === 'linkedin_connect') {
    const shortSkills = signals.topSkills.slice(0, 2).join(' & ');
    const namePart = context.recruiterName.trim();
    if (language === 'en') {
      const hello = namePart ? `Hi ${namePart},` : 'Hello,';
      const ctx = linkedinContext
        ? `regarding ${linkedinContext}`
        : `for the ${position} role at ${company}`;
      let draft = '';
      if (tone === 'concise') {
        draft = `${hello} I'm ${signals.fullName}${shortSkills ? ` (${shortSkills})` : ''}. I recently applied ${ctx} and would love to connect and follow ${company}'s updates. Best regards!`;
      } else if (tone === 'warm') {
        draft = `${hello} I'm ${signals.fullName}, passionate about ${shortSkills || position}. I'm very excited about ${company} and applied ${ctx}. Would love to connect here!`;
      } else {
        draft = `${hello} I am ${signals.fullName}${signals.roleTitle ? `, ${signals.roleTitle}` : ''}. I am reaching out ${ctx}${shortSkills ? ` with a focus on ${shortSkills}` : ''}. I would be honored to connect on LinkedIn.`;
      }
      return {
        subject: '',
        body: trimToMaxChars(draft, 300),
      };
    }

    const helloTr = namePart ? `Merhaba ${namePart},` : 'Merhaba,';
    const ctxTr = linkedinContext
      ? `${linkedinContext} vesilesiyle`
      : `${company} bünyesindeki ${position} ilanı kapsamında`;
    let draftTr = '';
    if (tone === 'concise') {
      draftTr = `${helloTr} Ben ${signals.fullName}${shortSkills ? ` (${shortSkills})` : ''}. ${ctxTr} başvurumu ilettim; ağınızda yer almak ve ${company} fırsatlarını takip etmek isterim. İyi çalışmalar!`;
    } else if (tone === 'warm') {
      draftTr = `${helloTr} Ben ${signals.fullName}. ${shortSkills ? `${shortSkills} alanında çalışıyorum ve ` : ''}${company}’nin projelerini ilgiyle takip ediyorum. ${ctxTr} bağlantıda kalmak çok güzel olur!`;
    } else {
      draftTr = `${helloTr} Ben ${signals.fullName}${signals.roleTitle ? `, ${signals.roleTitle}` : ''}. ${ctxTr} iletişime geçiyorum${shortSkills ? `; ${shortSkills} alanındaki çalışmalarımı paylaşmaktan mutluluk duyarım` : ''}. Bağlantı kurmak isterim.`;
    }
    return {
      subject: '',
      body: trimToMaxChars(draftTr, 300),
    };
  }

  // 4. RET BİLDİRİMİNE PROFESYONEL CEVAP
  if (scenarioId === 'rejection_reply') {
    if (language === 'en') {
      const subject = `Re: ${position} Application — Thank You (${signals.fullName})`;
      const feedbackLine = context.askFeedback
        ? tone === 'concise'
          ? '\n\nIf you have a moment, I would truly appreciate one brief piece of feedback on how I can strengthen my candidacy for future roles.'
          : '\n\nAs I continue developing my profile, I would be very grateful for any brief feedback you could share regarding areas I can improve for future opportunities.'
        : '';

      if (tone === 'concise') {
        return {
          subject,
          body: `${greeting}\n\nThank you for updating me on the ${position} role at ${company} and for your time throughout the process.${feedbackLine}\n\nI remain very interested in ${company} and hope we can stay in touch for future roles aligned with ${skillsText}.\n\n${signOff}\n${signature}`,
        };
      }
      if (tone === 'warm') {
        return {
          subject,
          body: `${greeting}\n\nThank you for letting me know and for the thoughtful experience throughout the ${position} process at ${company}. While I'm disappointed not to be joining the team this time, I really enjoyed learning more about your work.${feedbackLine}\n\nI would love to stay connected and be kept in mind for future openings where ${backgroundHighlightEn} could be a strong match. Wishing you and the team every success!\n\n${signOff}\n${signature}`,
        };
      }
      return {
        subject,
        body: `${greeting}\n\nThank you for informing me of your decision regarding the ${position} position at ${company} and for the time your team invested in reviewing my application.${feedbackLine}\n\nAlthough I will not be moving forward at this stage, my admiration for ${company} remains strong. Should a future role arise that aligns with ${backgroundHighlightEn}, I would welcome the opportunity to be considered again.\n\nThank you once again, and I wish you a successful hiring process.\n\n${signOff}\n${signature}`,
      };
    }

    const subject = `Ynt: ${position} Başvurusu — Teşekkürler (${signals.fullName})`;
    const feedbackLineTr = context.askFeedback
      ? tone === 'concise'
        ? '\n\nVaktiniz olursa kendimi geliştirebilmem adına başvuru veya görüşme sürecimle ilgili kısa bir geri bildirim paylaşabilirseniz çok sevinirim.'
        : '\n\nMesleki gelişimimi daha doğru yönlendirebilmek adına, uygun olduğunuz bir zamanda sürecim veya profilimle ilgili kısa ve yapıcı bir geri bildirim paylaşabilirseniz benim için çok kıymetli olur.'
      : '';

    if (tone === 'concise') {
      return {
        subject,
        body: `${greeting}\n\n${company} bünyesindeki ${position} süreciyle ilgili bilgilendirmeniz ve ayırdığınız zaman için teşekkür ederim.${feedbackLineTr}\n\n${company}’yi yakından takip etmeye devam edeceğim; ${skillsText} alanındaki gelecek fırsatlar için iletişimde kalmayı çok isterim.\n\n${signOff}\n${signature}`,
      };
    }
    if (tone === 'warm') {
      return {
        subject,
        body: `${greeting}\n\n${company}’deki ${position} süreci boyunca gösterdiğiniz ilgi ve nazik geri dönüşünüz için çok teşekkür ederim. Bu dönem yollarımız kesişmese de ekibinizi ve projelerinizi tanımak benim için çok değerli bir deneyimdi.${feedbackLineTr}\n\nİleride ${backgroundHighlightTr} ile örtüşen yeni bir pozisyon açıldığında tekrar değerlendirilmekten mutluluk duyarım. Size ve ekibinize başarılar dilerim.\n\n${signOff}\n${signature}`,
      };
    }
    return {
      subject,
      body: `${greeting}\n\n${company} bünyesindeki ${position} pozisyonu değerlendirme sonucunu paylaştığınız ve başvuruma ayırdığınız zaman için teşekkür ederim.${feedbackLineTr}\n\nBu aşamada olumlu ilerleyemesek de ${company} kurum kültürüne ve projelerine olan ilgim devam etmektedir. Gelecekte ${backgroundHighlightTr} ile uyumlu olabilecek açık pozisyonlar için aday havuzunuzda değerlendirilmekten memnuniyet duyarım.\n\nSüreçteki nezaketiniz için tekrar teşekkür eder, çalışmalarınızda başarılar dilerim.\n\n${signOff}\n${signature}`,
    };
  }

  // 5. BAŞVURU / MÜLAKAT DURUM TAKİP MAİLİ (FOLLOW-UP)
  if (language === 'en') {
    const subject = `Following Up — ${position} Application (${signals.fullName})`;
    if (tone === 'concise') {
      return {
        subject,
        body: `${greeting}\n\nI hope you are having a great week. I wanted to kindly follow up on my ${position} application/interview at ${company} from ${appliedDate}.\n\nI remain very enthusiastic about the opportunity to contribute with ${skillsText}. Please let me know if any additional information would be helpful.\n\n${signOff}\n${signature}`,
      };
    }
    if (tone === 'warm') {
      return {
        subject,
        body: `${greeting}\n\nI hope everything is going smoothly on your end! I'm reaching out to gently check in on the status of the ${position} process at ${company} following our interaction ${appliedDate}.\n\nI am still very excited about the role and would love to bring ${backgroundHighlightEn} to your team. No rush at all—just wanted to share that I'm happy to provide anything else you might need.\n\n${signOff}\n${signature}`,
      };
    }
    return {
      subject,
      body: `${greeting}\n\nI hope this message finds you well. I am writing to respectfully follow up on the status of my candidacy for the ${position} position at ${company}, regarding our step ${appliedDate}.\n\nI remain strongly committed to this opportunity and confident that ${backgroundHighlightEn} align closely with your team's objectives. Please let me know if there are any updates on the timeline or if I can supply additional materials.\n\nThank you for your time and consideration.\n\n${signOff}\n${signature}`,
    };
  }

  const subject = `Başvuru Durumu Hakkında — ${position} (${signals.fullName})`;
  if (tone === 'concise') {
    return {
      subject,
      body: `${greeting}\n\nİyi haftalar dilerim. ${appliedDate} tarihinde gerçekleştirdiğimiz ${company} — ${position} süreciyle ilgili güncel durumu nazikçe sormak istedim.\n\nPozisyona olan ilgim ve motivasyonum devam etmektedir. Değerlendirme sürecinde ek bir bilgi veya belge gerekirse memnuniyetle paylaşırım.\n\n${signOff}\n${signature}`,
    };
  }
  if (tone === 'warm') {
    return {
      subject,
      body: `${greeting}\n\nUmarım harika bir hafta geçiriyorsunuzdur. ${appliedDate} tarihinde adım attığımız ${company} — ${position} sürecinin güncel durumu hakkında nazikçe bilgi almak istedim.\n\n${backgroundHighlightTr} ile ekibinize katkı sunma fikri beni hâlâ çok heyecanlandırıyor. Sürecin takvimi hakkında paylaşabileceğiniz bir güncelleme veya benden beklediğiniz ek bir detay olursa her zaman ulaşabilirsiniz.\n\n${signOff}\n${signature}`,
    };
  }
  return {
    subject,
    body: `${greeting}\n\nUmarım çalışmalarınız verimli ilerliyordur. ${company} bünyesindeki ${position} pozisyonu kapsamında ${appliedDate} tarihinde gerçekleşen başvurum/görüşmemizin güncel değerlendirme durumu hakkında nazikçe bilgi almak amacıyla yazıyorum.\n\nPozisyona olan ilgimin güçlü biçimde devam ettiğini ve ${backgroundHighlightTr} ile ekibinizin hedeflerine değer katabileceğimi yeniden vurgulamak isterim. Süreç takvimiyle ilgili bir güncelleme ya da iletmemi arzu ettiğiniz ek bir bilgi bulunuyorsa memnuniyetle paylaşırım.\n\nZamanınız ve ilginiz için teşekkür ederim.\n\n${signOff}\n${signature}`,
  };
}
