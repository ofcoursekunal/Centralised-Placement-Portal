const { Op } = require('sequelize');
const { Company, Job, Student, Application } = require('../models');

// ─── Language Detection ────────────────────────────────────────────────────────
function detectLang(msg) {
  // Hindi/Devanagari script
  if (/[\u0900-\u097F]/.test(msg)) return 'hi';
  // Hinglish keywords
  const hinglish = ['kya', 'mujhe', 'batao', 'karo', 'kaise', 'chahiye', 'nahi', 'haan', 'hai', 'hain', 'kaisa', 'kab', 'kahan', 'kyun', 'mera', 'meri', 'muje', 'bata', 'job chahiye', 'resume banana', 'interview', 'lagao', 'company', 'kitna', 'kuch', 'ek', 'bahut', 'achha', 'theek', 'thik', 'bol', 'kar', 'aaj', 'kal', 'pls', 'plz', 'yaar', 'bhai', 'bro'];
  if (hinglish.some(w => msg.includes(w))) return 'hinglish';
  // Marathi keywords
  const marathi = ['majhya', 'tyala', 'sagla', 'aahe', 'nahi', 'mala', 'kon', 'kashe', 'ka', 'khup', 'aata', 'sangा', 'mahit', 'sांga'];
  if (marathi.some(w => msg.includes(w))) return 'mr';
  return 'en';
}

// ─── Translation Map ────────────────────────────────────────────────────────────
const T = {
  greeting: {
    en: `👋 **Hello! I'm your Placement Assistant.**\n\nI can help you with:\n• 🏢 Company information & open jobs\n• 📄 Resume & CV tips\n• 🎯 Interview preparation advice\n• 📊 CGPA & eligibility queries\n• 🛠️ Skills to learn for your dream job\n• 📝 Application process guidance\n• 🎓 Internship vs Placement differences\n\nWhat would you like to know today?`,

    hi: `👋 **नमस्ते! मैं आपका Placement Assistant हूँ।**\n\nमैं इन विषयों में आपकी मदद कर सकता हूँ:\n• 🏢 कंपनियाँ और नौकरियाँ\n• 📄 Resume बनाने के टिप्स\n• 🎯 Interview की तैयारी\n• 📊 CGPA और योग्यता\n• 🛠️ कौन से Skills सीखें\n• 📝 Apply कैसे करें\n• 🎓 Internship vs Placement\n\nआप क्या जानना चाहते हैं?`,

    hinglish: `👋 **Hello bhai! Main tumhara Placement Assistant hoon!** 😎\n\nMain in cheezein mein help kar sakta hoon:\n• 🏢 Companies aur jobs dhundna\n• 📄 Resume banana\n• 🎯 Interview ki taiyari\n• 📊 CGPA requirements\n• 🛠️ Kaunse skills seekhein\n• 📝 Apply kaise karein\n• 🎓 Internship vs Placement\n\nBolo kya chahiye?`,

    mr: `👋 **नमस्कार! मी तुमचा Placement Assistant आहे।**\n\nमी या गोष्टींमध्ये मदत करू शकतो:\n• 🏢 कंपन्या आणि नोकऱ्या\n• 📄 Resume टिप्स\n• 🎯 Interview तयारी\n• 📊 CGPA माहिती\n• 🛠️ Skills\n• 📝 Apply कसे करावे\n\nकाय जाणून घ्यायचे आहे?`,
  },

  resumeTips: {
    en: `📄 **How to Build a Strong Resume:**\n\n**1. Structure & Format:**\n• Keep it to 1 page (for freshers)\n• Use clean fonts like Calibri, Arial (11–12pt)\n• Save as PDF before submitting\n\n**2. Must-Have Sections:**\n• Contact Info (email, phone, LinkedIn, GitHub)\n• Education (CGPA, branch, year)\n• Skills (technical + soft skills)\n• Projects (3–5 with GitHub links)\n• Certifications & Awards\n\n**3. Content Tips:**\n• Use action verbs: *Built, Developed, Optimized, Led*\n• Quantify achievements: "Improved speed by 40%"\n• Tailor for each company\n\n**4. Mistakes to Avoid:**\n• Spelling/grammar errors\n• Using tables or columns (ATS unfriendly)\n\n💡 *Pro Tip: Use ATS-friendly templates from Overleaf or Canva.*`,

    hi: `📄 **एक अच्छा Resume कैसे बनाएं:**\n\n**1. Format:**\n• सिर्फ 1 पेज रखें (freshers के लिए)\n• Clean font: Calibri या Arial (11-12pt)\n• PDF में save करें\n\n**2. ज़रूरी Sections:**\n• Contact Info (email, phone, LinkedIn, GitHub)\n• Education (CGPA, branch, year)\n• Skills (technical + soft skills)\n• Projects (3-5, GitHub links के साथ)\n• Certifications\n\n**3. Content Tips:**\n• Action words use करें: *Banaya, Develop kiya, Optimize kiya*\n• Numbers दें: "Speed 40% बढ़ाई"\n• हर company के लिए customize करें\n\n**4. गलतियाँ जो न करें:**\n• Spelling mistakes\n• Tables या columns (ATS-friendly नहीं)\n\n💡 *Overleaf या Canva के ATS-friendly templates use करें।*`,

    hinglish: `📄 **Ek OP Resume kaise banao:**\n\n**Format:**\n• Ek hi page rakho (freshers ke liye)\n• Clean font use karo - Calibri ya Arial\n• PDF mein save karo bhai!\n\n**Kya Dalna Zaroori Hai:**\n• Contact info (email, phone, LinkedIn, GitHub)\n• Education - CGPA, branch, year\n• Skills - technical aur soft\n• Projects (3-5, GitHub links ke saath)\n• Certifications\n\n**Tips:**\n• Action words use karo: *Banaya, Develop kiya*\n• Numbers do: "Speed 40% improve ki"\n\n**Ye mat karo:**\n• Spelling mistakes 🚫\n• Tables use karna (ATS reject kar deta hai)\n\n💡 *Canva ya Overleaf ka template use karo yaar!*`,

    mr: `📄 **चांगला Resume कसा बनवावा:**\n\n• 1 पानाचा असावा\n• PDF मध्ये save करा\n• Contact, Education, Skills, Projects, Certifications समाविष्ट करा\n• Action words वापरा: *बनवले, Develop केले*\n• Numbers द्या: "Speed 40% सुधारली"\n\n💡 *Canva किंवा Overleaf वापरा.*`,
  },

  interviewTips: {
    en: `🎯 **Interview Preparation Guide:**\n\n**🔹 Before the Interview:**\n• Research the company thoroughly\n• Prepare "Tell me about yourself" (60–90 seconds)\n• Keep resume, ID, and certificates ready\n\n**🔹 Technical Round:**\n• Revise DSA, DBMS, OS, Networking\n• Practice on LeetCode / HackerRank\n• Know your projects inside-out\n\n**🔹 HR Round:**\n• Why this company? (Be specific)\n• Strengths & weaknesses (be honest)\n• Where do you see yourself in 5 years?\n\n**🔹 Body Language:**\n• Firm handshake, good eye contact\n• Don't fidget, speak clearly\n\n**🔹 After Interview:**\n• Send a thank-you email within 24 hours\n• Follow up if no response in 1 week\n\n💡 *Always have 2–3 questions ready to ask them!*`,

    hi: `🎯 **Interview की तैयारी कैसे करें:**\n\n**पहले:**\n• Company को अच्छे से research करें\n• "Tell me about yourself" तैयार करें (60-90 seconds)\n• Resume, ID, Certificates साथ रखें\n\n**Technical Round:**\n• DSA, DBMS, OS, Networking revise करें\n• LeetCode / HackerRank पर practice करें\n• अपने projects पूरी तरह जानें\n\n**HR Round:**\n• "यह company क्यों?" — specific जवाब दें\n• Strengths & weaknesses — honestly बताएं\n\n**Body Language:**\n• Eye contact बनाए रखें\n• Clearly बोलें, घबराएं नहीं\n\n**बाद में:**\n• 24 घंटे में Thank-you email भेजें\n\n💡 *उनसे भी 2-3 सवाल पूछने के लिए तैयार रहें!*`,

    hinglish: `🎯 **Interview kaise crack karein:**\n\n**Pehle kya karo:**\n• Company ko ache se research karo\n• "Tell me about yourself" 60-90 seconds mein prepare karo\n• Resume, ID ready rakho\n\n**Technical Round mein:**\n• DSA, DBMS, OS revise karo\n• LeetCode Easy-Medium solve karo\n• Apne projects ke baare mein sab pata hona chahiye\n\n**HR Round mein:**\n• "Ye company kyun?" - specific jawab do\n• Strengths aur weaknesses honestly bolo\n\n**Body Language:**\n• Eye contact rakho bhai\n• Clearly bolo, ghabrao mat\n\n💡 *Unse bhi 2-3 sawaal pucho - interview 2-way hota hai!*`,

    mr: `🎯 **Interview ची तयारी:**\n\n• Company बद्दल संशोधन करा\n• "Myself सांगा" 60-90 सेकंदात\n• DSA, DBMS, OS revise करा\n• LeetCode वर practice करा\n• HR मध्ये honest राहा\n• 24 तासांत Thank-you email पाठवा\n\n💡 *2-3 प्रश्न विचारण्यासाठी तयार राहा!*`,
  },

  fallback: {
    en: `🤔 I'm not sure about that, but here's what I **can** help with:\n\n• 🏢 "List all companies" or "Jobs at [company name]"\n• 💼 "Show me internships" / "Open placements"\n• 📄 "Resume tips"\n• 🎯 "Interview preparation tips"\n• 📊 "CGPA requirements"\n• 🛠️ "What skills should I learn?"\n• 📝 "How to apply for jobs?"\n• 🌟 "What is PPO?"\n\nYou can also message me in **Hindi** (हिंदी), **Hinglish**, or **Marathi** (मराठी)! 🇮🇳`,

    hi: `🤔 मुझे यह बिल्कुल समझ नहीं आया, लेकिन मैं इनमें मदद कर सकता हूँ:\n\n• 🏢 "सभी companies दिखाओ"\n• 💼 "Jobs दिखाओ" / "Internships दिखाओ"\n• 📄 "Resume tips"\n• 🎯 "Interview की तैयारी"\n• 📊 "CGPA कितनी चाहिए"\n• 🛠️ "कौन सी skills सीखूं"\n\nकृपया अपना सवाल फिर से पूछें!`,

    hinglish: `🤔 Yaar, samajh nahi aaya! Par ye sab pooch sakte ho:\n\n• 🏢 "Companies dikhao"\n• 💼 "Jobs dikhao" / "Internship chahiye"\n• 📄 "Resume tips do"\n• 🎯 "Interview tips do"\n• 📊 "CGPA kitna chahiye"\n• 🛠️ "Kya seekhna chahiye"\n\nDobara poochho, main help karunga! 😊`,

    mr: `🤔 मला नाही समजले, पण मी यात मदत करू शकतो:\n\n• 🏢 "कंपन्या दाखवा"\n• 💼 "Jobs दाखवा"\n• 📄 "Resume टिप्स"\n• 🎯 "Interview तयारी"\n\nपुन्हा विचारा!`,
  },
};

// ─── Helpers ────────────────────────────────────────────────────────────────────
const jobLine = (j) => `• **${j.title}** (${j.type}) at **${j.company?.name || 'Company'}**\n   📍 ${j.location || 'Remote'} | 💰 ${j.type === 'internship' ? `₹${j.stipend?.toLocaleString() || 'N/A'}/mo` : `${j.package || 'N/A'} LPA`} | Min CGPA: ${j.minCgpa}`;

const langGreet = { en: '', hi: ' (Hindi)', hinglish: ' (Hinglish)', mr: ' (Marathi)' };

// ─── Main Handler ───────────────────────────────────────────────────────────────
exports.handleChat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'Message is required' });

    const msg = message.toLowerCase().trim();
    const lang = detectLang(msg);
    let reply = null;

    // ─── 1. GREETINGS ────────────────────────────────────────────────────────────
    if (/^(hi|hello|hey|hii|helo|namaste|namaskar|good morning|good evening|good afternoon|yo|kaise ho|kaisa|hola|bonjour|kya haal|sup|wassup|jai hind)\b/.test(msg)
      || /[\u0900-\u097F]{2,}/.test(msg.split(' ')[0])) {
      reply = T.greeting[lang] || T.greeting.en;
    }

    // ─── 2. LANGUAGE SWITCH REQUEST ──────────────────────────────────────────────
    else if (msg.includes('hindi mein') || msg.includes('hindi me') || msg.includes('हिंदी में') || msg.includes('in hindi')) {
      reply = T.greeting.hi;
    }
    else if (msg.includes('marathi') || msg.includes('मराठी')) {
      reply = T.greeting.mr;
    }
    else if (msg.includes('english mein') || msg.includes('in english') || msg.includes('english me')) {
      reply = T.greeting.en;
    }

    // ─── 3. RESUME TIPS ──────────────────────────────────────────────────────────
    else if (msg.includes('resume') || msg.includes('cv') || msg.includes('curriculum vitae')
      || msg.includes('resumé') || msg.includes('biodata') || msg.includes('बायोडेटा') || msg.includes('resume banana')) {
      if (msg.includes('tip') || msg.includes('how') || msg.includes('make') || msg.includes('write') || msg.includes('build')
        || msg.includes('improve') || msg.includes('good') || msg.includes('banana') || msg.includes('कैसे') || msg.includes('kaise')) {
        reply = T.resumeTips[lang] || T.resumeTips.en;
      } else {
        const r = {
          en: `📄 **Resume Guidance:**\n\nUpload your resume from your **Profile page**. Ensure it's a PDF with updated projects and skills.\n\nWant detailed tips? Ask "**resume tips**"!`,
          hi: `📄 **Resume के बारे में:**\n\nApna resume **Profile page** se upload karo। PDF format mein hona chahiye।\n\ndetailed tips ke liye "**resume tips**" poochho!`,
          hinglish: `📄 **Resume Guidance:**\n\nApna resume **Profile page** se upload karo bhai! PDF mein hona chahiye.\n\nAur tips chahiye? "**resume tips do**" bol!`,
          mr: `📄 **Resume बद्दल:**\n\n**Profile page** वरून resume upload करा. PDF असावा.\n\ndetailed tips साठी "**resume tips**" विचारा!`,
        };
        reply = r[lang] || r.en;
      }
    }

    // ─── 4. INTERVIEW TIPS ───────────────────────────────────────────────────────
    else if (msg.includes('interview') && (msg.includes('tip') || msg.includes('prepare') || msg.includes('how') || msg.includes('crack')
      || msg.includes('advice') || msg.includes('taiyari') || msg.includes('तैयारी') || msg.includes('कैसे') || msg.includes('kaise'))) {
      reply = T.interviewTips[lang] || T.interviewTips.en;
    }

    // ─── 5. CGPA / ELIGIBILITY ───────────────────────────────────────────────────
    else if (msg.includes('cgpa') || msg.includes('gpa') || msg.includes('eligib') || msg.includes('minimum marks')
      || msg.includes('kitna cgpa') || msg.includes('kitni marks') || msg.includes('योग्यता')) {
      const jobs = await Job.findAll({ where: { status: 'open' }, attributes: ['title', 'minCgpa', 'type'], limit: 10, include: [{ model: Company, as: 'company', attributes: ['name'] }] });
      const avgCgpa = jobs.reduce((s, j) => s + (j.minCgpa || 0), 0) / (jobs.length || 1);
      const summaries = {
        en: `📊 **CGPA & Eligibility:**\n\nAverage minimum CGPA from current listings: **${avgCgpa.toFixed(1)}**\n\n• 8.5+ → Top companies eligible\n• 7.5–8.4 → Most MNCs\n• 6.5–7.4 → Mid-tier companies\n• Below 6.5 → Focus on projects & skills\n\n**Current Requirements:**\n${jobs.slice(0, 5).map(j => `• **${j.title}** (${j.company?.name}): Min ${j.minCgpa || 'None'}`).join('\n')}`,
        hi: `📊 **CGPA और Eligibility:**\n\nअभी की jobs में average minimum CGPA: **${avgCgpa.toFixed(1)}**\n\n• 8.5+ → Top companies\n• 7.5-8.4 → ज़्यादातर MNCs\n• 6.5-7.4 → Mid-tier companies\n• 6.5 से कम → Projects और skills पर focus करो\n\n**Current Requirements:**\n${jobs.slice(0, 5).map(j => `• **${j.title}** (${j.company?.name}): Min ${j.minCgpa || 'None'}`).join('\n')}`,
        hinglish: `📊 **CGPA Requirements:**\n\nAbhi ki jobs mein average min CGPA: **${avgCgpa.toFixed(1)}**\n\n• 8.5+ → Top companies ke liye\n• 7.5-8.4 → Zyaadatar MNCs\n• 6.5-7.4 → Mid-tier companies\n• 6.5 se kum → Bhai, projects aur skills pe focus karo!\n\n${jobs.slice(0, 5).map(j => `• **${j.title}**: Min ${j.minCgpa || 'Nahi'}`).join('\n')}`,
        mr: `📊 **CGPA माहिती:**\n\nसध्याच्या jobs मध्ये सरासरी min CGPA: **${avgCgpa.toFixed(1)}**\n\n• 8.5+ → Top companies\n• 7.5-8.4 → MNCs\n• 6.5 पेक्षा कमी → Projects आणि skills वर लक्ष द्या\n\n${jobs.slice(0, 5).map(j => `• **${j.title}**: Min ${j.minCgpa || 'नाही'}`).join('\n')}`,
      };
      reply = summaries[lang] || summaries.en;
    }

    // ─── 6. SKILLS ───────────────────────────────────────────────────────────────
    else if (msg.includes('skill') || msg.includes('learn') || msg.includes('technology') || msg.includes('tech stack')
      || msg.includes('what to study') || msg.includes('kya seekhein') || msg.includes('क्या सीखूं') || msg.includes('kya sikhu')) {
      const jobs = await Job.findAll({ where: { status: 'open' }, attributes: ['skillsRequired'], limit: 20 });
      const allSkills = {};
      jobs.forEach(j => (j.skillsRequired || []).forEach(sk => { allSkills[sk] = (allSkills[sk] || 0) + 1; }));
      const topSkills = Object.entries(allSkills).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([sk]) => sk);
      const skillList = topSkills.map((s, i) => `${i + 1}. ${s}`).join('\n') || '1. React\n2. Node.js\n3. Python\n4. SQL\n5. DSA\n6. AWS';
      const r = {
        en: `🛠️ **In-Demand Skills Right Now:**\n\n${skillList}\n\n**Learning Paths:**\n🖥️ Full-Stack: HTML → JS → React → Node.js → SQL\n🐍 Data Science: Python → Pandas → ML → Deep Learning\n☁️ Cloud/DevOps: Linux → Docker → AWS → Kubernetes\n\n**Free Resources:** freeCodeCamp, YouTube, LeetCode, Google Certs`,
        hi: `🛠️ **अभी In-Demand Skills:**\n\n${skillList}\n\n**Learning Path:**\n🖥️ Web Dev: HTML → JS → React → Node.js → SQL\n🐍 Data Science: Python → Pandas → ML\n☁️ Cloud: Linux → Docker → AWS\n\n**Free Resources:** YouTube (CodeWithHarry), LeetCode, freeCodeCamp`,
        hinglish: `🛠️ **Abhi Ye Skills Seekho Yaar:**\n\n${skillList}\n\n**Kaise Seekho:**\n🖥️ Web Dev: HTML → JS → React → Node.js\n🐍 Data Science: Python → Pandas → ML\n☁️ Cloud: Linux → Docker → AWS\n\n**Free mein:** YouTube (CodeWithHarry), freeCodeCamp, LeetCode!`,
        mr: `🛠️ **आत्ता In-Demand Skills:**\n\n${skillList}\n\n**शिकण्याचा मार्ग:**\n🖥️ Web Dev: HTML → JS → React → Node.js\n🐍 Data Science: Python → ML\n☁️ Cloud: Docker → AWS\n\nYouTube, LeetCode वर free शिका!`,
      };
      reply = r[lang] || r.en;
    }

    // ─── 7. HOW TO APPLY ─────────────────────────────────────────────────────────
    else if (msg.includes('how to apply') || msg.includes('apply kaise') || msg.includes('how do i apply')
      || msg.includes('application process') || msg.includes('apply karna') || msg.includes('kaise apply')) {
      const r = {
        en: `📝 **How to Apply:**\n\n1️⃣ Complete your **Profile** (branch, CGPA, skills, resume)\n2️⃣ Go to **Jobs** section\n3️⃣ Filter by Location / Domain / Skills\n4️⃣ Check eligibility (CGPA, deadline)\n5️⃣ Click **Apply** — done!\n6️⃣ Track status on your Dashboard:\n   🔵 Applied → 🟡 Shortlisted → 💬 Interviewed → 🟢 Selected\n\n💡 *Apply early — seats fill fast!*`,
        hi: `📝 **Apply कैसे करें:**\n\n1️⃣ **Profile** complete करें (branch, CGPA, skills, resume)\n2️⃣ **Jobs** section जाएं\n3️⃣ Filter use करें - Location, Domain, Skills\n4️⃣ Eligibility check करें\n5️⃣ **Apply** button दबाएं — हो गया!\n6️⃣ Dashboard पर status track करें:\n   🔵 Applied → 🟡 Shortlisted → 🟢 Selected\n\n💡 *जल्दी apply करो — seats जल्दी भरती हैं!*`,
        hinglish: `📝 **Apply Karne ka Process:**\n\n1️⃣ **Profile** complete karo (CGPA, skills, resume)\n2️⃣ **Jobs** section open karo\n3️⃣ Filter karo - Location, Domain, Skills\n4️⃣ Eligibility check karo\n5️⃣ **Apply** dabao — done!\n6️⃣ Dashboard pe track karo:\n   🔵 Applied → 🟡 Shortlisted → 🟢 Selected\n\n💡 *Jaldi apply karo yaar — seats jaldi bhar jaati hain!*`,
        mr: `📝 **Apply कसे करावे:**\n\n1️⃣ **Profile** पूर्ण करा\n2️⃣ **Jobs** section उघडा\n3️⃣ Filter वापरा\n4️⃣ Eligibility तपासा\n5️⃣ **Apply** click करा\n6️⃣ Dashboard वर track करा\n\n💡 *लवकर apply करा!*`,
      };
      reply = r[lang] || r.en;
    }

    // ─── 8. PPO ──────────────────────────────────────────────────────────────────
    else if (msg.includes('ppo') || msg.includes('pre placement') || msg.includes('pre-placement') || msg.includes('ppo kya') || msg.includes('ppo क्या')) {
      const r = {
        en: `🌟 **Pre-Placement Offer (PPO):**\n\nA PPO is a full-time job offer given to an intern **before** campus placement season. It's how companies retain top interns.\n\n**How to get a PPO:**\n✅ Deliver excellent, consistent work\n✅ Show initiative beyond your assigned tasks\n✅ Build strong relationships with your team\n✅ Ask for feedback regularly\n\n**Should you accept?**\nWeigh: Package vs market rate, growth, culture, location.\n\n💡 *Even if you decline, stay professional — the industry is small!*`,
        hi: `🌟 **PPO (Pre-Placement Offer) क्या है:**\n\nPPO वह job offer है जो कोई company अपने intern को **campus placement से पहले** देती है।\n\n**PPO कैसे पाएं:**\n✅ हमेशा अच्छा काम करो\n✅ खुद से initiative लो\n✅ Team के साथ अच्छे relations बनाओ\n✅ Regular feedback लो\n\n**Accept करें या नहीं?**\nPackage, growth, work culture देखकर decide करो।\n\n💡 *Decline करो तो भी professional रहो!*`,
        hinglish: `🌟 **PPO kya hota hai:**\n\nPPO ek job offer hai jo company apne intern ko **placement season se pehle** deti hai.\n\n**PPO kaise milega:**\n✅ Ache se kaam karo\n✅ Khud se kuch karo, sirf bolne ka wait mat karo\n✅ Team ke saath relationship banao\n\n**Accept karo ya nahi?**\nPackage, growth, culture dekh ke decide karo bhai!\n\n💡 *Decline bhi karo toh professional raho!*`,
        mr: `🌟 **PPO म्हणजे काय:**\n\nPPO म्हणजे company internship नंतर **placement आधी** देणारी full-time job offer.\n\n**PPO कसे मिळवावे:**\n✅ चांगले काम करा\n✅ Initiative घ्या\n✅ Team शी चांगले संबंध ठेवा\n\n💡 *Decline केले तरी professional राहा!*`,
      };
      reply = r[lang] || r.en;
    }

    // ─── 9. INTERNSHIP vs PLACEMENT ──────────────────────────────────────────────
    else if ((msg.includes('internship') && msg.includes('placement')) || msg.includes('difference') || msg.includes('antar') || msg.includes('अंतर')) {
      const r = {
        en: `🎓 **Internship vs Placement:**\n\n• **Duration:** Internship = 2–6 months | Placement = Permanent\n• **Pay:** Stipend/month vs Annual Package (LPA)\n• **Who:** 2nd/3rd year vs Final year\n• **Leads to:** PPO (Internship) → Direct Job (Placement)\n\n💡 *Do at least 1 internship before final year!*`,
        hi: `🎓 **Internship vs Placement:**\n\n• **Duration:** Internship = 2-6 महीने | Placement = Permanent\n• **Pay:** Monthly Stipend vs Annual Package\n• **कौन:** 2nd/3rd year vs Final year\n• **Result:** PPO मिल सकता है (Internship से)\n\n💡 *Final year से पहले कम से कम 1 internship जरूर करो!*`,
        hinglish: `🎓 **Internship vs Placement - Difference:**\n\n• **Time:** Internship = 2-6 mahine | Placement = Permanent job\n• **Paisa:** Monthly stipend vs Annual package (LPA)\n• **Kaun apply kare:** 2nd/3rd year vs Final year\n• **Fayda:** Internship se PPO mil sakta hai!\n\n💡 *Final year se pehle 1 internship zaroor karo yaar!*`,
        mr: `🎓 **Internship vs Placement:**\n\n• Internship = 2-6 महिने | Placement = कायमचे\n• Stipend vs Annual Package\n• 2री/3री year vs शेवटचे year\n• Internship → PPO मिळू शकते\n\n💡 *शेवटच्या वर्षाआधी 1 internship करा!*`,
      };
      reply = r[lang] || r.en;
    }

    // ─── 10. LIST COMPANIES ───────────────────────────────────────────────────────
    else if (msg.includes('list companies') || msg.includes('all companies') || msg.includes('what companies') || msg.includes('show companies')
      || msg.includes('companies dikhao') || msg.includes('companies dikha') || msg.includes('कंपनियाँ') || msg.includes('companies दिखाओ')) {
      const companies = await Company.findAll({ where: { isVerified: true }, limit: 8 });
      const label = { en: 'Verified Companies on the Portal', hi: 'Portal पर Verified Companies', hinglish: 'Portal pe Companies', mr: 'Portal वरील Companies' };
      if (companies.length) {
        reply = `🏢 **${label[lang] || label.en}:**\n\n${companies.map((c, i) => `${i + 1}. **${c.name}**\n   🏭 ${c.industry || 'N/A'} | 📍 ${c.location || 'Flexible'}`).join('\n\n')}\n\n💡 ${lang === 'hi' ? '"[company name] ki jobs dikhao" puchho!' : lang === 'hinglish' ? '"[company] ki jobs dikhao" bol!' : 'Ask "What jobs does [company name] have?"'}`;
      } else {
        reply = lang === 'hi' ? 'अभी कोई verified company नहीं है।' : lang === 'hinglish' ? 'Abhi koi company nahi hai yaar!' : 'No verified companies found yet.';
      }
    }

    // ─── 11. SPECIFIC COMPANY ────────────────────────────────────────────────────
    else {
      const allCompanies = await Company.findAll();
      const specificCompany = allCompanies.find(c => msg.includes(c.name.toLowerCase()));

      if (specificCompany) {
        if (msg.includes('jobs') || msg.includes('openings') || msg.includes('hiring') || msg.includes('internship') || msg.includes('position')
          || msg.includes('kya hai') || msg.includes('ki jobs') || msg.includes('mein jobs')) {
          const jobs = await Job.findAll({ where: { companyId: specificCompany.id, status: 'open' } });
          if (jobs.length) {
            reply = `🏢 **${specificCompany.name}** ${lang === 'hi' ? 'actively hire kar raha hai' : lang === 'hinglish' ? 'ke paas jobs hain bhai' : 'is actively hiring'}!\n\n${jobs.map(j => jobLine({ ...j.toJSON(), company: specificCompany })).join('\n\n')}\n\n📌 ${lang === 'hi' ? 'Jobs tab pe jakar apply karo!' : lang === 'hinglish' ? 'Jobs tab pe jao aur apply karo!' : 'Go to the Jobs tab to apply!'}`;
          } else {
            reply = `😔 **${specificCompany.name}** ${lang === 'hi' ? 'mein abhi koi opening nahi hai.' : lang === 'hinglish' ? 'mein abhi koi job nahi hai yaar.' : 'has no open positions right now.'}\n\n🌐 ${specificCompany.website || (lang === 'hi' ? 'Website nahi di' : 'Website not provided')}`;
          }
        } else {
          const jobs = await Job.findAll({ where: { companyId: specificCompany.id, status: 'open' } });
          reply = `🏢 **${specificCompany.name}**\n\n• 🏭 ${specificCompany.industry || 'N/A'}\n• 📍 ${specificCompany.location || 'N/A'}\n• 🌐 ${specificCompany.website || 'N/A'}\n• ✅ ${specificCompany.isVerified ? (lang === 'hi' ? 'Verified Partner' : 'Verified Campus Partner') : 'Pending'}\n• 💼 ${jobs.length} open role(s)\n\n${jobs.map(j => `• ${j.title} (${j.type})`).join('\n') || ''}`;
        }
      }

      // ─── 12. GENERAL JOBS ──────────────────────────────────────────────────────
      else if (msg.includes('job') || msg.includes('internship') || msg.includes('hiring') || msg.includes('opening') || msg.includes('placement') || msg.includes('opportunity')
        || msg.includes('naukri') || msg.includes('नौकरी') || msg.includes('rojgar') || msg.includes('jobs dikhao') || msg.includes('jobs chahiye')) {
        const isIntern = msg.includes('internship') || msg.includes('intern');
        const jobs = await Job.findAll({ where: { status: 'open', ...(isIntern ? { type: { [Op.in]: ['internship', 'both'] } } : { type: { [Op.in]: ['placement', 'both'] } }) }, limit: 5, include: [{ model: Company, as: 'company' }] });
        const total = await Job.count({ where: { status: 'open' } });
        const typeLabel = isIntern ? (lang === 'hi' ? 'Internships' : lang === 'hinglish' ? 'Internships' : 'Internship') : (lang === 'hi' ? 'Jobs' : 'Placement');
        if (jobs.length) {
          reply = `🔥 **${typeLabel} Opportunities (${total} total open):**\n\n${jobs.map(j => jobLine(j)).join('\n\n')}\n\n📌 ${lang === 'hi' ? 'Jobs tab pe jaao aur apply karo!' : lang === 'hinglish' ? 'Jobs tab pe jao yaar, apply karo!' : 'Go to the Jobs tab to explore all!'}`;
        } else {
          reply = lang === 'hi' ? `Abhi koi ${typeLabel} nahi hai.` : lang === 'hinglish' ? `Abhi koi ${typeLabel} nahi mil rahi yaar!` : `No open ${typeLabel} right now.`;
        }
      }

      // ─── 13. FALLBACK ──────────────────────────────────────────────────────────
      else {
        reply = T.fallback[lang] || T.fallback.en;
      }
    }

    res.json({ success: true, reply, lang });

  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
