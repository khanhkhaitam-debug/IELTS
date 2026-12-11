export type AppLang = 'vi' | 'en';

export interface Translations {
  nav: {
    home: string;
    writing: string;
    reading: string;
    mistakes: string;
    skills: string;
    signIn: string;
    connecting: string;
    defaultScholar: string;
    signOutTitle: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    enterWriting: string;
    openMistakes: string;
    levelLabel: string;
    xpLabel: string;
    completedLabel: string;
    completedUnit: string;
    targetBandLabel: string;
    targetBandAria: string;
  };
  skills: {
    eyebrow: string;
    title: string;
    writingTag: string;
    writingTitle: string;
    writingDesc: string;
    practiceTask1: string;
    practiceTask2: string;
    readyTag: string;
    viewRoadmap: string;
    readingTag: string;
    enterReading: string;
    readingTitle: string;
    readingDesc: string;
    listeningTitle: string;
    listeningDesc: string;
    speakingTitle: string;
    speakingDesc: string;
  };
  sessions: {
    eyebrow: string;
    title: string;
    loading: string;
    empty: string;
    completed: string;
    stepPrefix: string;
    review: string;
    continueWork: string;
    deleteAria: string;
  };
  footer: {
    left: string;
    right: string;
  };
  mistakes: {
    eyebrow: string;
    title: string;
    subtitle: string;
    viewAll: string;
    signInTitle: string;
    signInDesc: string;
    signInBtn: string;
    emptyTitle: string;
    emptyDesc: string;
    filterAll: string;
    filterNeedsReview: string;
    filterMastered: string;
    noMatch: string;
    repeatedPrefix: string;
    repeatedSuffix: string;
    statusMastered: string;
    statusNeedsReview: string;
    sourceLabel: string;
    wrongLabel: string;
    correctedLabel: string;
    practicePrompt: string;
    practicePlaceholder: string;
    close: string;
    check: string;
    passedTitle: string;
    retryTitle: string;
    suggestionPrefix: string;
    hidePractice: string;
    practiceNow: string;
    reviewAgain: string;
    markMastered: string;
    deleteAria: string;
  };
  writing: {
    backHome: string;
    questLabel: string;
    task1Short: string;
    task2Short: string;
    muteAria: string;
    unmuteAria: string;
    steps: [string, string, string, string, string];
    task1Tab: string;
    task2Tab: string;
    topicSelectAria: string;
    task2Topics: { value: string; label: string }[];
    task1Topics: { value: string; label: string }[];
    newPrompt: string;
    min150: string;
    min250: string;
    step1NextHint: string;
    startStep2: string;
    outlineTitle: string;
    showOutline: string;
    hideOutline: string;
    outlineHiddenMsg: string;
    outlineHiddenHint: string;
    promptRef: string;
    step2Title: string;
    step2Desc: string;
    wordsUnit: string;
    draftPlaceholder: string;
    saveDraft: string;
    upgradeBtn: string;
    upgradingBtn: string;
    step3Eyebrow: string;
    step3Title: string;
    draftBand: string;
    upgradedBand: string;
    originalDraft: string;
    upgradedVersion: string;
    sentencesToTranslateSuffix: string;
    explanationTitle: string;
    editDraft: string;
    goStep4: string;
    step4Title: string;
    step4Desc: string;
    translatedPrefix: string;
    sentenceUnit: string;
    sourceToTarget: string;
    yourTranslationLabel: string;
    translationPlaceholder: string;
    prevSentence: string;
    nextSentence: string;
    saveTranslations: string;
    evaluateBtn: string;
    evaluatingBtn: string;
    allSentencesTitle: string;
    notTranslated: string;
    step5Eyebrow: string;
    step5Title: string;
    guestBanner: string;
    signInNow: string;
    sentencePrefix: string;
    accurate: string;
    needsFixSaved: string;
    yourAttempt: string;
    emptyAttempt: string;
    band75Suggestion: string;
    completedTitle: string;
    noTranslationSaved: string;
    backHomeArchive: string;
    practiceNewPrompt: string;
    chartUnitLabel: string;
    chartDefaultTitle: string;
    noticeNewPrompt: string;
    noticeDraftSaved: string;
    noticeTransSaved: string;
    noticeCompletedSaved: (count: number) => string;
    errMinDraft: string;
    errNoTranslations: string;
  };
  modal: {
    closeAria: string;
    statusTag: string;
    backHome: string;
    goWriting: string;
    reading: {
      title: string;
      subtitle: string;
      modules: { name: string; detail: string }[];
    };
    listening: {
      title: string;
      subtitle: string;
      modules: { name: string; detail: string }[];
    };
    speaking: {
      title: string;
      subtitle: string;
      modules: { name: string; detail: string }[];
    };
  };
  reading: {
    backHome: string;
    backToList: string;
    eyebrow: string;
    title: string;
    filterHeading: string;
    filterDesc: string;
    topicLabel: string;
    bandLabel: string;
    generateBtn: string;
    generatingBtn: string;
    generateError: string;
    noExactMatch: string;
    wordsUnit: string;
    questionsUnit: string;
    startReading: string;
    questionsHeading: string;
    submitAnswers: string;
    retryPassage: string;
  };
  errors: {
    authFailed: string;
    boundaryTitle: string;
    boundaryPermMsg: string;
    reload: string;
  };
}

export const TRANSLATIONS: Record<AppLang, Translations> = {
  vi: {
    nav: {
      home: 'Trang chủ',
      writing: 'Luyện Writing',
      reading: 'Luyện Reading',
      mistakes: 'Kho lỗi sai',
      skills: '4 Kỹ năng',
      signIn: 'Đăng nhập Google',
      connecting: 'Đang kết nối...',
      defaultScholar: 'Học viên',
      signOutTitle: 'Đăng xuất',
    },
    hero: {
      eyebrow: 'Học viện IELTS nhập vai · Phương pháp Tư duy Tiếng Việt → Nâng +1 Band → Dịch Chuẩn Anh',
      title: 'Chinh Phục IELTS Theo Lộ Trình Anh Hùng',
      subtitle:
        'Triển khai ý tưởng trọn vẹn bằng tiếng Việt, nâng cấp mạch lạc +1.0 Band rồi chuyển ngữ từng câu sang tiếng Anh học thuật. Mọi lỗi sai đều được lưu vào Kho Ôn Tập.',
      enterWriting: 'Vào ải IELTS Writing',
      openMistakes: 'Mở Kho Lỗi Sai',
      levelLabel: 'Cấp bậc Học giả',
      xpLabel: 'Kinh nghiệm tích lũy',
      completedLabel: 'Bài Writing hoàn thành',
      completedUnit: 'bài',
      targetBandLabel: 'Mục tiêu IELTS Band',
      targetBandAria: 'Chọn mục tiêu IELTS Band',
    },
    skills: {
      eyebrow: 'Bốn Thánh Điện Kỹ Năng · Hệ thống luyện thi toàn diện',
      title: 'Chọn Kỹ Năng Luyện Tập',
      writingTag: 'Đang mở · 5 bước AI',
      writingTitle: 'IELTS Writing',
      writingDesc:
        'Gồm Task 1 & Task 2. Lập ý tiếng Việt, nâng +1 Band rồi dịch từng câu sang tiếng Anh.',
      practiceTask1: 'Luyện Task 1',
      practiceTask2: 'Luyện Task 2',
      readyTag: 'Khung sẵn sàng',
      viewRoadmap: 'Xem lộ trình',
      readingTag: 'Đang mở · Topic & Band',
      enterReading: 'Vào ải Reading',
      readingTitle: 'IELTS Reading',
      readingDesc:
        'Tháp Cổ Ngữ cho phép chọn bài đọc theo 2 tiêu chí: Topic học thuật và mức Band điểm mục tiêu.',
      listeningTitle: 'IELTS Listening',
      listeningDesc:
        'Điện Thính Giác luyện nghe 4 Section, nghe chép chính tả và nhận diện bẫy distractor.',
      speakingTitle: 'IELTS Speaking',
      speakingDesc:
        'Khán Đài Hung Biện luyện Part 1–3, mở rộng ý tưởng mạch lạc và phản xạ tự nhiên.',
    },
    sessions: {
      eyebrow: 'Lưu trữ đám mây · Đồng bộ tiến trình',
      title: 'Nhật Ký Bài Viết Của Bạn',
      loading: 'Đang tải dữ liệu bài viết...',
      empty:
        'Bạn chưa có bài Writing nào được lưu. Nhấn "Luyện Task 1" hoặc "Luyện Task 2" phía trên để bắt đầu.',
      completed: 'Hoàn thành',
      stepPrefix: 'Bước',
      review: 'Xem lại bài',
      continueWork: 'Tiếp tục làm',
      deleteAria: 'Xóa bài viết',
    },
    footer: {
      left: 'Arcana IELTS — Học viện luyện thi IELTS theo lộ trình 5 bước',
      right: 'Lưu tiến trình & Kho lỗi sai bằng tài khoản Google',
    },
    mistakes: {
      eyebrow: 'Kho Kiến Thức Ôn Tập · Tự động tổng hợp từ bài Writing',
      title: 'Kho Lỗi Sai Thường Gặp',
      subtitle:
        'Các điểm ngữ pháp, từ vựng và cấu trúc câu bạn hay mắc lỗi được lưu tự động tại đây để ôn luyện lại cho đến khi thành thạo.',
      viewAll: 'Xem toàn bộ',
      signInTitle: 'Đăng nhập để mở khóa Kho Ôn Tập cá nhân',
      signInDesc:
        'Hệ thống sẽ tự động phân loại các lỗi ngữ pháp, collocation và diễn đạt bạn hay sai qua từng bài luyện viết để bạn ôn lại mọi lúc.',
      signInBtn: 'Đăng nhập bằng Google',
      emptyTitle: 'Chưa có lỗi sai nào được ghi nhận',
      emptyDesc:
        'Hãy hoàn thành quy trình 5 bước trong mục IELTS Writing. Mọi điểm kiến thức cần cải thiện ở Bước 5 sẽ tự động xuất hiện tại đây để bạn ôn tập.',
      filterAll: 'Tất cả',
      filterNeedsReview: 'Cần ôn',
      filterMastered: 'Đã thuộc',
      noMatch: 'Không có mục lỗi nào khớp với bộ lọc hiện tại.',
      repeatedPrefix: 'Sai',
      repeatedSuffix: 'lần',
      statusMastered: 'Đã thành thạo',
      statusNeedsReview: 'Cần ôn tập',
      sourceLabel: 'Câu tiếng Việt:',
      wrongLabel: 'Lỗi từng viết',
      correctedLabel: 'Cách viết chuẩn',
      practicePrompt: 'Thử dịch lại câu tiếng Việt trên sang tiếng Anh chuẩn:',
      practicePlaceholder: 'Nhập câu tiếng Anh mới của bạn...',
      close: 'Đóng',
      check: 'Kiểm tra',
      passedTitle: 'Chính xác! Bạn đã khắc phục được lỗi này (+25 XP).',
      retryTitle: 'Cần chỉnh thêm một chút:',
      suggestionPrefix: 'Gợi ý:',
      hidePractice: 'Ẩn bài tập',
      practiceNow: 'Ôn tập lại ngay',
      reviewAgain: 'Ôn lại',
      markMastered: 'Đã thuộc',
      deleteAria: 'Xóa mục lỗi sai',
    },
    writing: {
      backHome: 'Trang chủ',
      questLabel: 'IELTS Writing Quest',
      task1Short: 'Task 1 (Biểu đồ)',
      task2Short: 'Task 2 (Nghị luận)',
      muteAria: 'Tắt âm thanh',
      unmuteAria: 'Bật âm thanh',
      steps: [
        'Đề bài & Dàn ý',
        'Viết tiếng Việt',
        'Nâng cấp +1 Band',
        'Dịch từng câu',
        'Sửa lỗi & Lưu',
      ],
      task1Tab: 'Writing Task 1 (Biểu đồ)',
      task2Tab: 'Writing Task 2 (Nghị luận)',
      topicSelectAria: 'Chọn chủ đề đề thi',
      task2Topics: [
        { value: '', label: 'Chủ đề: Ngẫu nhiên (Tất cả)' },
        { value: 'Education and Learning', label: 'Giáo dục & Học tập' },
        { value: 'Technology and Artificial Intelligence', label: 'Công nghệ & Trí tuệ nhân tạo' },
        { value: 'Environment and Climate Change', label: 'Môi trường & Biến đổi khí hậu' },
        { value: 'Work, Career and Economy', label: 'Công việc, Sự nghiệp & Kinh tế' },
        { value: 'Health and Modern Lifestyle', label: 'Sức khỏe & Lối sống hiện đại' },
        { value: 'Urbanization, Housing and Transport', label: 'Đô thị hóa, Nhà ở & Giao thông' },
        { value: 'Government, Public Spending and Policy', label: 'Chính phủ & Chính sách công' },
        { value: 'Media, Advertising and Culture', label: 'Truyền thông, Quảng cáo & Văn hóa' },
        { value: 'Family, Youth and Society', label: 'Gia đình, Giới trẻ & Xã hội' },
        { value: 'Globalization and International Tourism', label: 'Toàn cầu hóa & Du lịch' },
        { value: 'Crime, Law and Justice', label: 'Tội phạm, Pháp luật & Công lý' },
      ],
      task1Topics: [
        { value: '', label: 'Dạng số liệu: Ngẫu nhiên' },
        { value: 'Renewable Energy and Environment', label: 'Năng lượng & Môi trường' },
        { value: 'Education and Employment Trends', label: 'Giáo dục & Việc làm' },
        { value: 'Population and Urban Growth', label: 'Dân số & Đô thị hóa' },
        { value: 'Household Spending and Consumption', label: 'Chi tiêu & Tiêu dùng' },
        { value: 'Transport and Commuting Modes', label: 'Giao thông & Đi lại' },
      ],
      newPrompt: 'Tạo đề mới',
      min150: 'Tối thiểu 150 từ',
      min250: 'Tối thiểu 250 từ',
      step1NextHint:
        'Bước tiếp theo: Bạn sẽ tự triển khai toàn bộ bài viết bằng tiếng Việt trước khi AI nâng cấp band.',
      startStep2: 'Bắt đầu viết tiếng Việt',
      outlineTitle: 'Dàn ý gợi ý',
      showOutline: 'Mở dàn ý',
      hideOutline: 'Ẩn dàn ý',
      outlineHiddenMsg: 'Dàn ý đang được ẩn để bạn tự rèn tư duy lập ý.',
      outlineHiddenHint: 'Nhấn nút "Mở dàn ý" phía trên nếu bạn cần gợi ý cấu trúc bài viết.',
      promptRef: 'Đề bài tham khảo',
      step2Title: 'Bước 2: Viết toàn bộ bài bằng tiếng Việt',
      step2Desc:
        'Tập trung vào ý tưởng, lập luận và bố cục 4 đoạn rõ ràng. Chưa cần lo lắng về tiếng Anh.',
      wordsUnit: 'từ',
      draftPlaceholder:
        'Hãy viết đầy đủ Mở bài, Tổng quan/Quan điểm, Thân bài 1, Thân bài 2 (và Kết bài nếu là Task 2) bằng tiếng Việt...',
      saveDraft: 'Lưu nháp',
      upgradeBtn: 'Nâng cấp +1 Band (Tiếng Việt)',
      upgradingBtn: 'Đang phân tích & nâng cấp...',
      step3Eyebrow: 'Bước 3 · Tối ưu Task Achievement / Response & Coherence / Cohesion',
      step3Title: 'Bài viết đã được điều chỉnh (+1.0 Band bằng tiếng Việt)',
      draftBand: 'Band nháp',
      upgradedBand: 'Sau điều chỉnh',
      originalDraft: 'Bài viết gốc của bạn',
      upgradedVersion: 'Phiên bản nâng cấp (+1 Band · Tiếng Việt)',
      sentencesToTranslateSuffix: 'câu để dịch',
      explanationTitle: 'Giải thích lý do điều chỉnh (TA/TR & Coherence/Cohesion)',
      editDraft: 'Sửa lại bài tiếng Việt',
      goStep4: 'Chuyển sang dịch từng câu (Bước 4)',
      step4Title: 'Bước 4: Dịch từng câu sang tiếng Anh',
      step4Desc: 'Dịch từng câu trong bài tiếng Việt đã tối ưu sang tiếng Anh học thuật.',
      translatedPrefix: 'Đã dịch',
      sentenceUnit: 'câu',
      sourceToTarget: 'Tiếng Việt → Tiếng Anh',
      yourTranslationLabel: 'Bản dịch tiếng Anh của bạn:',
      translationPlaceholder: 'Nhập câu tiếng Anh tương ứng...',
      prevSentence: 'Câu trước',
      nextSentence: 'Câu tiếp theo',
      saveTranslations: 'Lưu bản dịch',
      evaluateBtn: 'Chấm điểm & Sửa lỗi (Bước 5)',
      evaluatingBtn: 'Đang chấm & sửa lỗi...',
      allSentencesTitle: 'Toàn bộ bài dịch theo thứ tự',
      notTranslated: '(Chưa dịch)',
      step5Eyebrow: 'Hoàn thành 5 bước · Kết quả đánh giá chi tiết',
      step5Title: 'Tổng kết & Sửa lỗi chi tiết',
      guestBanner:
        'Bạn đang học ở chế độ khách. Đăng nhập Google để lưu bài viết và các lỗi sai vào Kho Ôn Tập ngoài Trang chủ.',
      signInNow: 'Đăng nhập ngay',
      sentencePrefix: 'Câu',
      accurate: 'Đạt chuẩn',
      needsFixSaved: 'Cần sửa & Đã lưu Kho Lỗi Sai',
      yourAttempt: 'Bản dịch của bạn',
      emptyAttempt: '(Bỏ trống)',
      band75Suggestion: 'Gợi ý chuẩn Band 7.5+',
      completedTitle: 'Bài viết đã hoàn thành',
      noTranslationSaved: '(Chưa có bản dịch)',
      backHomeArchive: 'Về Trang chủ & Xem Kho Lỗi Sai',
      practiceNewPrompt: 'Luyện đề mới',
      chartUnitLabel: 'Đơn vị:',
      chartDefaultTitle: 'Biểu đồ tham khảo',
      noticeNewPrompt: 'Đã tạo đề thi mới!',
      noticeDraftSaved: 'Đã lưu bản nháp tiếng Việt.',
      noticeTransSaved: 'Đã lưu tiến độ dịch từng câu.',
      noticeCompletedSaved: (count: number) =>
        `Đã hoàn thành bài học và lưu ${count} điểm kiến thức vào Kho Lỗi Sai!`,
      errMinDraft:
        'Hãy viết ít nhất khoảng 30 ký tự (một đoạn mở bài hoặc ý chính) bằng tiếng Việt trước nhé.',
      errNoTranslations: 'Hãy dịch ít nhất một vài câu sang tiếng Anh trước khi nộp bài chấm lỗi nhé.',
    },
    modal: {
      closeAria: 'Đóng hộp thoại',
      statusTag: 'Khung kỹ năng sẵn sàng · Đang chờ nạp nội dung',
      backHome: 'Quay lại Trang chủ',
      goWriting: 'Luyện IELTS Writing ngay',
      reading: {
        title: 'IELTS Reading — Tháp Cổ Ngữ',
        subtitle: 'Khung kỹ năng Reading đã được dựng sẵn để bổ sung nội dung ở giai đoạn tiếp theo.',
        modules: [
          {
            name: 'Passage 1–3 Interactive',
            detail: 'Đọc hiểu học thuật với công cụ đánh dấu từ khóa & phân tích câu.',
          },
          {
            name: 'Dạng bài trọng tâm',
            detail: 'True / False / Not Given, Matching Headings và Summary Completion.',
          },
          {
            name: 'Tự động lưu bẫy lỗi sai',
            detail: 'Lưu từ vựng paraphrase và lý do chọn nhầm vào Kho Ôn Tập.',
          },
        ],
      },
      listening: {
        title: 'IELTS Listening — Điện Thính Giác',
        subtitle:
          'Khung kỹ năng Listening đã được dựng sẵn để tích hợp âm thanh và phương pháp luyện nghe.',
        modules: [
          {
            name: 'Section 1–4 Audio Trials',
            detail: 'Luyện nghe theo ngữ cảnh hội thoại đời sống đến bài giảng học thuật.',
          },
          {
            name: 'Dictation & Gap-Fill',
            detail: 'Nghe chép chính tả từng đoạn ngắn và kiểm tra chính tả chuẩn xác.',
          },
          {
            name: 'Lưu bẫy phát âm & Distractors',
            detail: 'Ghi nhớ các lỗi nghe nhầm số, thì và bẫy đổi ý của người nói.',
          },
        ],
      },
      speaking: {
        title: 'IELTS Speaking — Khán Đài Hung Biện',
        subtitle: 'Khung kỹ năng Speaking đã sẵn sàng cho phần luyện phản xạ và phát triển ý.',
        modules: [
          {
            name: 'Part 1, 2 & 3 Cue Cards',
            detail: 'Phỏng vấn tương tác với dàn ý tiếng Việt trước khi chuyển sang tiếng Anh.',
          },
          {
            name: 'Mở rộng ý tưởng & Fluency',
            detail: 'Gợi ý cấu trúc trả lời tự nhiên và từ vựng ghi điểm Band 7.5+.',
          },
          {
            name: 'Kho lỗi phát âm & Ngữ pháp nói',
            detail: 'Theo dõi các lỗi phản xạ thường gặp để luyện lại ngoài trang chủ.',
          },
        ],
      },
    },
    reading: {
      backHome: 'Trang chủ',
      backToList: 'Danh sách bài đọc',
      eyebrow: 'IELTS Reading · Tháp Cổ Ngữ',
      title: 'Chọn Bài Đọc Theo Topic & Band Điểm',
      filterHeading: 'Lọc hoặc Tạo Bài Đọc Theo 2 Tiêu Chí',
      filterDesc:
        'Chọn Chủ đề (Topic) và mức Band điểm mong muốn để lọc thư viện bài đọc hoặc tạo đề đọc AI tương ứng.',
      topicLabel: '1. Chủ đề (Topic)',
      bandLabel: '2. Mức Band điểm',
      generateBtn: 'Tạo bài đọc AI mới',
      generatingBtn: 'Đang tạo bài đọc...',
      generateError: 'Không thể tạo bài đọc mới. Vui lòng thử lại.',
      noExactMatch:
        'Chưa có bài đọc mẫu khớp đồng thời cả Topic và Band điểm này. Bạn có thể nhấn tạo bài đọc AI ngay bên dưới!',
      wordsUnit: 'từ',
      questionsUnit: 'câu hỏi',
      startReading: 'Mở bài đọc',
      questionsHeading: 'Câu hỏi đọc hiểu',
      submitAnswers: 'Nộp đáp án & Xem giải thích',
      retryPassage: 'Làm lại bài này',
    },
    errors: {
      authFailed: 'Không thể đăng nhập Google lúc này. Vui lòng thử lại.',
      boundaryTitle: 'Gián đoạn kết nối Học Viện',
      boundaryPermMsg:
        'Phiên đăng nhập hoặc quyền truy cập dữ liệu chưa hợp lệ. Vui lòng đăng nhập lại bằng Google để đồng bộ dữ liệu.',
      reload: 'Tải lại trang',
    },
  },
  en: {
    nav: {
      home: 'Home',
      writing: 'Writing Quest',
      reading: 'Reading Quest',
      mistakes: 'Mistake Archive',
      skills: '4 Skills',
      signIn: 'Sign in with Google',
      connecting: 'Connecting...',
      defaultScholar: 'Scholar',
      signOutTitle: 'Sign out',
    },
    hero: {
      eyebrow: 'RPG IELTS Academy · Think in Vietnamese → +1 Band Upgrade → Translate to Academic English',
      title: 'Master IELTS Through a Heroic 5-Step Quest',
      subtitle:
        'Develop rich ideas in Vietnamese first, upgrade Task Response & Coherence by +1.0 Band, then translate sentence by sentence into Band 7.5+ English. Every recurring mistake is archived for targeted review.',
      enterWriting: 'Enter IELTS Writing',
      openMistakes: 'Open Mistake Archive',
      levelLabel: 'Scholar Rank',
      xpLabel: 'Total Experience',
      completedLabel: 'Completed Quests',
      completedUnit: 'essays',
      targetBandLabel: 'Target IELTS Band',
      targetBandAria: 'Select target IELTS Band',
    },
    skills: {
      eyebrow: 'Four Sanctuaries of Mastery · Complete IELTS Training Hub',
      title: 'Choose Your Skill Sanctuary',
      writingTag: 'Active · 5-Step AI Quest',
      writingTitle: 'IELTS Writing',
      writingDesc:
        'Includes Task 1 & Task 2. Draft in Vietnamese, boost +1 Band, and translate sentence by sentence.',
      practiceTask1: 'Practice Task 1',
      practiceTask2: 'Practice Task 2',
      readyTag: 'Framework Ready',
      viewRoadmap: 'View Roadmap',
      readingTag: 'Active · Topic & Band',
      enterReading: 'Enter Reading',
      readingTitle: 'IELTS Reading',
      readingDesc:
        'Runic Tower lets you pick academic passages by both Topic and target Band score.',
      listeningTitle: 'IELTS Listening',
      listeningDesc:
        'Acoustic Shrine for 4-section audio trials, dictation drills, and distractor recognition.',
      speakingTitle: 'IELTS Speaking',
      speakingDesc:
        'Grand Amphitheater for Part 1–3 cue cards, structured fluency, and natural expression.',
    },
    sessions: {
      eyebrow: 'Cloud Sync · Saved Progress',
      title: 'Your Writing Journal',
      loading: 'Loading saved writing quests...',
      empty:
        'No saved writing sessions yet. Click "Practice Task 1" or "Practice Task 2" above to begin.',
      completed: 'Completed',
      stepPrefix: 'Step',
      review: 'Review Essay',
      continueWork: 'Resume',
      deleteAria: 'Delete writing session',
    },
    footer: {
      left: 'Arcana IELTS — 5-Step IELTS Mastery Academy',
      right: 'Progress & Mistake Archive synced via Google Account',
    },
    mistakes: {
      eyebrow: 'Knowledge Review Vault · Auto-collected from Writing Quests',
      title: 'Recurring Mistake Archive',
      subtitle:
        'Grammar, vocabulary, and sentence-structure errors detected in your essays are automatically grouped here so you can drill them until mastered.',
      viewAll: 'View All',
      signInTitle: 'Sign in to unlock your personal Mistake Vault',
      signInDesc:
        'The academy automatically categorizes grammar, collocation, and academic tone mistakes across every essay for focused review.',
      signInBtn: 'Sign in with Google',
      emptyTitle: 'No mistakes recorded yet',
      emptyDesc:
        'Complete the 5-step IELTS Writing workflow. Any grammar or lexical gaps found in Step 5 will appear here automatically for practice.',
      filterAll: 'All',
      filterNeedsReview: 'Needs Review',
      filterMastered: 'Mastered',
      noMatch: 'No mistake entries match your current filter.',
      repeatedPrefix: 'Repeated',
      repeatedSuffix: 'x',
      statusMastered: 'Mastered',
      statusNeedsReview: 'Needs Review',
      sourceLabel: 'Vietnamese Source:',
      wrongLabel: 'Previous Attempt',
      correctedLabel: 'Target Standard',
      practicePrompt: 'Try re-translating the Vietnamese sentence into accurate English:',
      practicePlaceholder: 'Type your revised English sentence...',
      close: 'Close',
      check: 'Check',
      passedTitle: 'Spot on! You have overcome this mistake (+25 XP).',
      retryTitle: 'Almost there — review this note:',
      suggestionPrefix: 'Suggestion:',
      hidePractice: 'Hide Drill',
      practiceNow: 'Practice Now',
      reviewAgain: 'Review Again',
      markMastered: 'Mark Mastered',
      deleteAria: 'Delete mistake entry',
    },
    writing: {
      backHome: 'Home',
      questLabel: 'IELTS Writing Quest',
      task1Short: 'Task 1 (Charts)',
      task2Short: 'Task 2 (Essay)',
      muteAria: 'Mute sound effects',
      unmuteAria: 'Enable sound effects',
      steps: [
        'Prompt & Outline',
        'Vietnamese Draft',
        '+1 Band Upgrade',
        'Translate Sentences',
        'Review & Archive',
      ],
      task1Tab: 'Writing Task 1 (Charts)',
      task2Tab: 'Writing Task 2 (Essay)',
      topicSelectAria: 'Select essay topic',
      task2Topics: [
        { value: '', label: 'Topic: Random (All Topics)' },
        { value: 'Education and Learning', label: 'Education & Learning' },
        { value: 'Technology and Artificial Intelligence', label: 'Technology & AI' },
        { value: 'Environment and Climate Change', label: 'Environment & Climate Change' },
        { value: 'Work, Career and Economy', label: 'Work, Career & Economy' },
        { value: 'Health and Modern Lifestyle', label: 'Health & Modern Lifestyle' },
        { value: 'Urbanization, Housing and Transport', label: 'Urbanization, Housing & Transport' },
        { value: 'Government, Public Spending and Policy', label: 'Government & Public Spending' },
        { value: 'Media, Advertising and Culture', label: 'Media, Advertising & Culture' },
        { value: 'Family, Youth and Society', label: 'Family, Youth & Society' },
        { value: 'Globalization and International Tourism', label: 'Globalization & Tourism' },
        { value: 'Crime, Law and Justice', label: 'Crime, Law & Justice' },
      ],
      task1Topics: [
        { value: '', label: 'Chart Topic: Random' },
        { value: 'Renewable Energy and Environment', label: 'Energy & Environment' },
        { value: 'Education and Employment Trends', label: 'Education & Employment' },
        { value: 'Population and Urban Growth', label: 'Population & Urban Growth' },
        { value: 'Household Spending and Consumption', label: 'Household Spending' },
        { value: 'Transport and Commuting Modes', label: 'Transport & Commuting' },
      ],
      newPrompt: 'New Prompt',
      min150: 'Minimum 150 words',
      min250: 'Minimum 250 words',
      step1NextHint:
        'Next step: Draft your entire essay in Vietnamese first so you can focus purely on ideas and structure.',
      startStep2: 'Start Vietnamese Draft',
      outlineTitle: 'Suggested Outline',
      showOutline: 'Show Outline',
      hideOutline: 'Hide Outline',
      outlineHiddenMsg: 'The outline is hidden by default to train your independent planning.',
      outlineHiddenHint: 'Click "Show Outline" above whenever you want structural guidance.',
      promptRef: 'Prompt Reference',
      step2Title: 'Step 2: Write Full Draft in Vietnamese',
      step2Desc:
        'Focus on arguments, data comparisons, and clear 4-paragraph structure before worrying about English.',
      wordsUnit: 'words',
      draftPlaceholder:
        'Write your complete Introduction, Overview/Thesis, Body 1, Body 2 (and Conclusion for Task 2) in Vietnamese...',
      saveDraft: 'Save Draft',
      upgradeBtn: 'Upgrade +1 Band (Vietnamese)',
      upgradingBtn: 'Analyzing & upgrading...',
      step3Eyebrow: 'Step 3 · Optimizing Task Achievement / Response & Coherence / Cohesion',
      step3Title: 'Upgraded Essay (+1.0 Band in Vietnamese)',
      draftBand: 'Draft Band',
      upgradedBand: 'Upgraded',
      originalDraft: 'Your Original Draft',
      upgradedVersion: 'Upgraded Version (+1 Band · Vietnamese)',
      sentencesToTranslateSuffix: 'sentences to translate',
      explanationTitle: 'Why These Adjustments Raise Your Band (TA/TR & Coherence/Cohesion)',
      editDraft: 'Edit Vietnamese Draft',
      goStep4: 'Translate Sentence by Sentence (Step 4)',
      step4Title: 'Step 4: Translate Each Sentence into English',
      step4Desc:
        'Translate each sentence from the upgraded Vietnamese essay into academic English.',
      translatedPrefix: 'Translated',
      sentenceUnit: 'sentences',
      sourceToTarget: 'Vietnamese → English',
      yourTranslationLabel: 'Your English translation:',
      translationPlaceholder: 'Enter the corresponding English sentence...',
      prevSentence: 'Previous',
      nextSentence: 'Next Sentence',
      saveTranslations: 'Save Translations',
      evaluateBtn: 'Evaluate & Fix Errors (Step 5)',
      evaluatingBtn: 'Evaluating & checking errors...',
      allSentencesTitle: 'Full Essay Sentence Sequence',
      notTranslated: '(Not translated yet)',
      step5Eyebrow: '5-Step Quest Complete · Detailed Assessment',
      step5Title: 'Summary & Sentence-by-Sentence Feedback',
      guestBanner:
        'You are practicing as a guest. Sign in with Google to save your essay and sync mistakes to your Homepage Archive.',
      signInNow: 'Sign in Now',
      sentencePrefix: 'Sentence',
      accurate: 'Accurate',
      needsFixSaved: 'Needs Fix · Saved to Archive',
      yourAttempt: 'Your Translation',
      emptyAttempt: '(Blank)',
      band75Suggestion: 'Band 7.5+ Model Sentence',
      completedTitle: 'Completed Writing Quest',
      noTranslationSaved: '(No translation saved)',
      backHomeArchive: 'Back to Home & Mistake Archive',
      practiceNewPrompt: 'Practice New Prompt',
      chartUnitLabel: 'Unit:',
      chartDefaultTitle: 'Chart Reference',
      noticeNewPrompt: 'Generated a fresh IELTS prompt!',
      noticeDraftSaved: 'Vietnamese draft saved.',
      noticeTransSaved: 'Sentence translations saved.',
      noticeCompletedSaved: (count: number) =>
        `Quest completed! ${count} knowledge points saved to your Mistake Archive.`,
      errMinDraft:
        'Please write at least 30 characters in Vietnamese (an opening or main paragraph) before upgrading.',
      errNoTranslations: 'Please translate at least a few sentences into English before submitting.',
    },
    modal: {
      closeAria: 'Close modal',
      statusTag: 'Skill Framework Ready · Content Coming Next',
      backHome: 'Back to Home',
      goWriting: 'Practice IELTS Writing Now',
      reading: {
        title: 'IELTS Reading — Runic Tower',
        subtitle:
          'The Reading skill framework is prepared and ready for passage modules in the next phase.',
        modules: [
          {
            name: 'Interactive Passages 1–3',
            detail: 'Academic reading with keyword highlighting and sentence breakdown.',
          },
          {
            name: 'Core Question Types',
            detail: 'True / False / Not Given, Matching Headings, and Summary Completion.',
          },
          {
            name: 'Paraphrase Trap Archive',
            detail: 'Automatically saves tricky distractors and synonym pairs for review.',
          },
        ],
      },
      listening: {
        title: 'IELTS Listening — Acoustic Shrine',
        subtitle:
          'The Listening skill framework is ready for audio tracks and comprehension drills.',
        modules: [
          {
            name: 'Sections 1–4 Audio Trials',
            detail: 'Practice from everyday dialogues to academic university lectures.',
          },
          {
            name: 'Dictation & Gap-Fill',
            detail: 'Segment-by-segment dictation with strict spelling validation.',
          },
          {
            name: 'Distractor & Pronunciation Log',
            detail: 'Tracks number/tense traps and speaker self-corrections.',
          },
        ],
      },
      speaking: {
        title: 'IELTS Speaking — Grand Amphitheater',
        subtitle:
          'The Speaking skill framework is prepared for cue cards and structured fluency drills.',
        modules: [
          {
            name: 'Part 1, 2 & 3 Cue Cards',
            detail: 'Plan ideas rapidly in Vietnamese before delivering natural English responses.',
          },
          {
            name: 'Idea Expansion & Fluency',
            detail: 'Guided Band 7.5+ phrasing and natural discourse markers.',
          },
          {
            name: 'Spoken Grammar & Pronunciation Log',
            detail: 'Tracks recurring spoken slip-ups in your Homepage Mistake Archive.',
          },
        ],
      },
    },
    reading: {
      backHome: 'Home',
      backToList: 'Passage Library',
      eyebrow: 'IELTS Reading · Runic Tower',
      title: 'Select Reading Passage by Topic & Band',
      filterHeading: 'Choose or Generate by 2 Criteria',
      filterDesc:
        'Filter the passage library by Topic and Band score, or generate a fresh AI passage calibrated to your exact selection.',
      topicLabel: '1. Topic',
      bandLabel: '2. Target Band',
      generateBtn: 'Generate AI Passage',
      generatingBtn: 'Generating passage...',
      generateError: 'Unable to generate a new passage. Please try again.',
      noExactMatch:
        'No built-in passage matches both this Topic and Band yet. Click below to generate one with AI!',
      wordsUnit: 'words',
      questionsUnit: 'questions',
      startReading: 'Open Passage',
      questionsHeading: 'Comprehension Questions',
      submitAnswers: 'Check Answers & Explanations',
      retryPassage: 'Try Again',
    },
    errors: {
      authFailed: 'Unable to sign in with Google right now. Please try again.',
      boundaryTitle: 'Academy Connection Interrupted',
      boundaryPermMsg:
        'Your session or data permissions need refreshing. Please sign in again with Google to sync your progress.',
      reload: 'Reload Page',
    },
  },
};
