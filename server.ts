import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const MODEL_NAME = 'gemini-4-hydrogen';

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < retries) {
        await new Promise((r) => setTimeout(r, 700 * Math.pow(2, i)));
      }
    }
  }
  throw lastError;
}

function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Step 1: Generate IELTS Writing Prompt + Hidden Vietnamese Outline
  app.post('/api/writing/generate-prompt', async (req, res) => {
    try {
      const { taskType, topicHint } = req.body as {
        taskType?: 'task1' | 'task2';
        topicHint?: string;
      };

      const selectedTask = taskType === 'task1' ? 'task1' : 'task2';
      const topicDirective = topicHint?.trim()
        ? `Topic preference: ${topicHint.trim()}.`
        : 'Choose a realistic, fresh IELTS Academic topic.';

      const instruction =
        selectedTask === 'task1'
          ? `You are a senior IELTS Academic Writing exam writer. Create an authentic IELTS Academic Writing Task 1 prompt with realistic quantitative data suitable for a clear chart (bar, line, or pie). ${topicDirective}
Return strict JSON:
- topicCategory: short Vietnamese category name (max 40 chars, e.g. "Năng lượng & Môi trường", "Giáo dục & Việc làm")
- promptTitle: concise Vietnamese quest title (max 80 chars)
- promptText: official English IELTS Task 1 prompt (2-3 sentences ending with "Summarise the information by selecting and reporting the main features, and make comparisons where relevant.")
- chartType: one of "bar", "line", "pie"
- chartTitle: concise English chart title
- chartUnit: measurement unit (e.g., "%", "million tonnes", "thousand people")
- chartLabels: array of 4 to 6 short labels (e.g., years or categories)
- chartSeriesAName: name of first data series (e.g., "Country A" or "2010")
- chartSeriesAValues: array of numbers matching chartLabels length
- chartSeriesBName: name of second data series (or empty string if single series pie chart)
- chartSeriesBValues: array of numbers matching chartLabels length (or empty array if single series pie chart)
- outline: array of 5 to 6 concise Vietnamese outline bullets covering Mở bài (Paraphrase), Tổng quan (Overview - 2 xu hướng chính), Thân bài 1 (nhóm số liệu 1), Thân bài 2 (nhóm số liệu 2 & so sánh).`
          : `You are a senior IELTS Academic Writing exam writer. Create an authentic IELTS Academic Writing Task 2 prompt (Opinion, Discussion, Problem-Solution, or Advantages-Disadvantages). ${topicDirective}
Return strict JSON:
- topicCategory: short Vietnamese category name (max 40 chars, e.g. "Công nghệ & Xã hội", "Giáo dục", "Đô thị hóa")
- promptTitle: concise Vietnamese quest title (max 80 chars)
- promptText: official English IELTS Task 2 prompt with clear question instruction (e.g., "To what extent do you agree or disagree?" or "Discuss both views and give your own opinion.")
- chartType: "none"
- chartTitle: ""
- chartUnit: ""
- chartLabels: []
- chartSeriesAName: ""
- chartSeriesAValues: []
- chartSeriesBName: ""
- chartSeriesBValues: []
- outline: array of 5 to 7 concise Vietnamese outline bullets covering Mở bài (Hook + Paraphrase + Thesis), Thân bài 1 (Luận điểm 1 + Giải thích + Ví dụ), Thân bài 2 (Luận điểm 2 + Giải thích + Ví dụ), Kết bài (Khẳng định lại quan điểm).`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: instruction,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                topicCategory: { type: Type.STRING },
                promptTitle: { type: Type.STRING },
                promptText: { type: Type.STRING },
                chartType: { type: Type.STRING },
                chartTitle: { type: Type.STRING },
                chartUnit: { type: Type.STRING },
                chartLabels: { type: Type.ARRAY, items: { type: Type.STRING } },
                chartSeriesAName: { type: Type.STRING },
                chartSeriesAValues: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                chartSeriesBName: { type: Type.STRING },
                chartSeriesBValues: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                outline: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'topicCategory',
                'promptTitle',
                'promptText',
                'chartType',
                'chartTitle',
                'chartUnit',
                'chartLabels',
                'chartSeriesAName',
                'chartSeriesAValues',
                'chartSeriesBName',
                'chartSeriesBValues',
                'outline',
              ],
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('Error generating prompt:', error);
      res.status(500).json({ error: extractErrorMessage(error) });
    }
  });

  // Step 3: Enhance Vietnamese Draft (+1 Band in TA/TR and CC) + Split into Sentences
  app.post('/api/writing/enhance-vietnamese', async (req, res) => {
    try {
      const { taskType, promptText, chartContext, vietnameseDraft, uiLang } = req.body as {
        taskType: 'task1' | 'task2';
        promptText: string;
        chartContext?: string;
        vietnameseDraft: string;
        uiLang?: 'vi' | 'en';
      };

      if (!vietnameseDraft || vietnameseDraft.trim().length < 30) {
        res.status(400).json({
          error:
            uiLang === 'en'
              ? 'Please write at least 30 characters in Vietnamese before upgrading.'
              : 'Vui lòng viết ít nhất 30 ký tự bằng tiếng Việt trước khi nâng cấp.',
        });
        return;
      }

      const taskLabel = taskType === 'task1' ? 'Task 1 (Task Achievement & Coherence/Cohesion)' : 'Task 2 (Task Response & Coherence/Cohesion)';
      const chartNote = chartContext ? `\nChart Data Reference:\n${chartContext}` : '';
      const explanationLangNote =
        uiLang === 'en'
          ? '4. Write a detailed explanation IN ENGLISH (enhancementExplanation) clearly pointing out:'
          : '4. Viết phần giải thích chi tiết bằng tiếng Việt (enhancementExplanation) chỉ rõ:';

      const prompt = `Bạn là Giám khảo IELTS Writing (Band 8.5+) hướng dẫn học viên Việt Nam.
Đề bài IELTS ${taskLabel}:
"${promptText}"${chartNote}

Bài viết nháp bằng tiếng Việt của học viên:
"""
${vietnameseDraft}
"""

Nhiệm vụ của bạn:
1. Đánh giá ước lượng band hiện tại của bài nháp cho 2 tiêu chí: Task Achievement/Response và Coherence/Cohesion (estimatedBandBefore, từ 4.0 đến 8.0, bước nhảy 0.5).
2. Đặt mục tiêu tăng đúng +1.0 band (estimatedBandAfter = min(9.0, estimatedBandBefore + 1.0)).
3. Dựa sát trên ý tưởng gốc của học viên, chỉnh sửa, thêm bớt hoặc tái cấu trúc lại toàn bộ bài viết BẰNG TIẾNG VIỆT (enhancedVietnamese) sao cho đạt mức band +1.0 đó về:
   - Task Achievement / Task Response: trả lời trọn vẹn mọi vế đề bài, thêm Overview rõ ràng (nếu Task 1) hoặc Thesis sắc bén (nếu Task 2), phát triển lập luận có chiều sâu và ví dụ/số liệu cụ thể, loại bỏ ý lan man hoặc thiếu logic.
   - Coherence & Cohesion: chia đoạn mạch lạc, câu chủ đề (topic sentence) rõ ràng ở đầu mỗi thân bài, sử dụng từ nối tự nhiên và mạch logic chặt chẽ giữa các câu.
   Lưu ý: Toàn bộ bài nâng cấp phải viết bằng tiếng Việt tự nhiên, rõ nghĩa, câu văn gãy gọn để học viên có thể dịch từng câu sang tiếng Anh ở bước tiếp theo. Không viết tiếng Anh trong phần enhancedVietnamese (trừ thuật ngữ riêng nếu thật sự cần).
${explanationLangNote}
   - Những điểm đã thêm/bớt/sửa ở tiêu chí Task Achievement/Response và lý do vì sao thay đổi đó giúp tăng band.
   - Những điểm đã cải thiện ở tiêu chí Coherence & Cohesion và lý do.
5. Tách toàn bộ bài enhancedVietnamese thành danh sách từng câu hoàn chỉnh (sentencesVi, từ 6 đến 22 câu, mỗi câu đứng độc lập theo đúng thứ tự bài viết, không đánh số thứ tự đầu câu).`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                estimatedBandBefore: { type: Type.NUMBER },
                estimatedBandAfter: { type: Type.NUMBER },
                enhancedVietnamese: { type: Type.STRING },
                enhancementExplanation: { type: Type.STRING },
                sentencesVi: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: [
                'estimatedBandBefore',
                'estimatedBandAfter',
                'enhancedVietnamese',
                'enhancementExplanation',
                'sentencesVi',
              ],
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('Error enhancing Vietnamese draft:', error);
      res.status(500).json({ error: extractErrorMessage(error) });
    }
  });

  // Step 5: Evaluate Sentence-by-Sentence English Translations & Extract Mistakes
  app.post('/api/writing/evaluate-translations', async (req, res) => {
    try {
      const { taskType, promptText, sentencesVi, translationsEn, uiLang } = req.body as {
        taskType: 'task1' | 'task2';
        promptText: string;
        sentencesVi: string[];
        translationsEn: string[];
        uiLang?: 'vi' | 'en';
      };

      if (!Array.isArray(sentencesVi) || !Array.isArray(translationsEn) || sentencesVi.length === 0) {
        res.status(400).json({
          error:
            uiLang === 'en'
              ? 'Missing Vietnamese sentences or English translations.'
              : 'Thiếu dữ liệu câu tiếng Việt hoặc bản dịch tiếng Anh.',
        });
        return;
      }

      const pairs = sentencesVi
        .map((vi, idx) => `Câu ${idx + 1}:\n- Tiếng Việt: ${vi}\n- Bản dịch của học viên: ${translationsEn[idx] || '(Bỏ trống)'}`)
        .join('\n\n');

      const feedbackLangDirective =
        uiLang === 'en'
          ? 'Write `feedbackVi` and `overallSummaryVi` IN ENGLISH so the learner can read explanations in English.'
          : 'Viết `feedbackVi` và `overallSummaryVi` BẰNG TIẾNG VIỆT.';

      const prompt = `Bạn là Giám khảo IELTS Writing chấm bản dịch tiếng Anh từng câu của học viên.
Đề bài IELTS ${taskType === 'task1' ? 'Task 1' : 'Task 2'}:
"${promptText}"

Danh sách từng câu và bản dịch của học viên:
${pairs}

${feedbackLangDirective}

Hãy chấm chi tiết từng câu và trả về JSON:
1. sentenceEvaluations: mảng đánh giá cho từng câu theo đúng thứ tự:
   - index: số thứ tự (0-based)
   - vietnameseSource: câu tiếng Việt gốc
   - userAttempt: câu tiếng Anh học viên viết
   - isAccurate: boolean (true nếu câu đúng ngữ pháp, tự nhiên và sát nghĩa học thuật; false nếu có lỗi cần sửa hoặc bỏ trống)
   - correctedEnglish: câu tiếng Anh chuẩn Band 7.5+ (luôn cung cấp phiên bản nâng cấp/chuẩn mực dù câu học viên đã đúng)
   - feedbackVi: giải thích chi tiết (chỉ ra lỗi sai cụ thể hoặc khen ngợi + gợi ý diễn đạt hay hơn)
   - hasMistake: boolean (true nếu học viên mắc lỗi kiến thức cần ôn lại)
   - errorCategory: nếu hasMistake=true, chọn ĐÚNG 1 trong 6 nhóm sau:
     "Ngữ pháp & Thì (Grammar & Tenses)"
     "Cấu trúc câu (Sentence Structure)"
     "Từ vựng & Collocation (Lexical Resource)"
     "Mạo từ, Giới từ & Số ít/nhiều"
     "Diễn đạt học thuật (Academic Tone)"
     "Mạch lạc & Liên kết (Coherence & Linking)"
     (nếu không có lỗi thì để "")
   - subTopic: nếu hasMistake=true, ghi tên điểm kiến thức cụ thể ngắn gọn (tối đa 80 ký tự). Nếu không có lỗi để "".
2. estimatedLexicalBand: số điểm ước lượng Lexical Resource (4.0 - 9.0)
3. estimatedGrammarBand: số điểm ước lượng Grammatical Range & Accuracy (4.0 - 9.0)
4. overallBand: điểm tổng quan ước lượng cho bài viết hoàn chỉnh (4.0 - 9.0)
5. overallSummaryVi: nhận xét tổng kết (3-5 câu nêu rõ điểm mạnh và 2-3 loại kiến thức cần ưu tiên ôn tập trong Kho Lỗi Sai).`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                sentenceEvaluations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      index: { type: Type.INTEGER },
                      vietnameseSource: { type: Type.STRING },
                      userAttempt: { type: Type.STRING },
                      isAccurate: { type: Type.BOOLEAN },
                      correctedEnglish: { type: Type.STRING },
                      feedbackVi: { type: Type.STRING },
                      hasMistake: { type: Type.BOOLEAN },
                      errorCategory: { type: Type.STRING },
                      subTopic: { type: Type.STRING },
                    },
                    required: [
                      'index',
                      'vietnameseSource',
                      'userAttempt',
                      'isAccurate',
                      'correctedEnglish',
                      'feedbackVi',
                      'hasMistake',
                      'errorCategory',
                      'subTopic',
                    ],
                  },
                },
                estimatedLexicalBand: { type: Type.NUMBER },
                estimatedGrammarBand: { type: Type.NUMBER },
                overallBand: { type: Type.NUMBER },
                overallSummaryVi: { type: Type.STRING },
              },
              required: [
                'sentenceEvaluations',
                'estimatedLexicalBand',
                'estimatedGrammarBand',
                'overallBand',
                'overallSummaryVi',
              ],
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('Error evaluating translations:', error);
      res.status(500).json({ error: extractErrorMessage(error) });
    }
  });

  // Mistake Archive Mini-Drill: Generate or Check a Quick Practice Sentence for a Mistake Category
  app.post('/api/mistakes/practice', async (req, res) => {
    try {
      const { category, subTopic, vietnameseSource, correctedEnglish, userPracticeAttempt, uiLang } = req.body as {
        category: string;
        subTopic: string;
        vietnameseSource: string;
        correctedEnglish: string;
        userPracticeAttempt: string;
        uiLang?: 'vi' | 'en';
      };

      const feedbackLang = uiLang === 'en' ? 'IN ENGLISH' : 'bằng tiếng Việt';

      const prompt = `Bạn là gia sư IELTS. Học viên đang ôn lại lỗi sai thuộc nhóm "${category}" — điểm kiến thức: "${subTopic}".
Câu tiếng Việt cần dịch lại: "${vietnameseSource}"
Đáp án chuẩn tham khảo: "${correctedEnglish}"
Câu học viên vừa viết lại để ôn tập: "${userPracticeAttempt}"

Hãy đánh giá ngắn gọn ${feedbackLang}:
- passed: boolean (true nếu học viên đã sửa được lỗi kiến thức "${subTopic}" và viết câu đúng ngữ pháp/tự nhiên)
- feedbackVi: giải thích ngắn gọn (2-3 câu) ${feedbackLang} vì sao đạt hoặc cần sửa chỗ nào
- suggestedSentence: câu tiếng Anh chuẩn gợi ý.`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                passed: { type: Type.BOOLEAN },
                feedbackVi: { type: Type.STRING },
                suggestedSentence: { type: Type.STRING },
              },
              required: ['passed', 'feedbackVi', 'suggestedSentence'],
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('Error checking mistake practice:', error);
      res.status(500).json({ error: extractErrorMessage(error) });
    }
  });

  // Reading Sanctuary: Generate IELTS Academic Reading passage calibrated by Topic & Band
  app.post('/api/reading/generate-passage', async (req, res) => {
    try {
      const { topic, band, uiLang } = req.body as {
        topic?: string;
        band?: string;
        uiLang?: 'vi' | 'en';
      };

      const chosenTopic = topic?.trim() || 'Science & Astronomy';
      const chosenBand = band?.trim() || '6.0 - 6.5';
      const expLang = uiLang === 'en' ? 'in English' : 'in Vietnamese';

      const prompt = `You are a senior IELTS Academic Reading test writer.
Create an authentic IELTS Academic Reading passage and 5 comprehension questions calibrated strictly to:
- Topic: "${chosenTopic}"
- Target Band Level: "${chosenBand}" (adjust lexical sophistication, academic hedging, sentence complexity, and paraphrase subtlety to match Band ${chosenBand}).

Return strict JSON:
- title: engaging academic title in English
- topic: "${chosenTopic}"
- band: "${chosenBand}"
- wordCount: approximate total word count (integer, 280-420)
- paragraphs: array of 4 well-developed academic paragraphs in English (do not prefix with "Paragraph A:" inside the text)
- questions: array of 5 IELTS Reading questions (mix of 3 "tfng" True/False/Not Given and 2 "mcq" Multiple Choice):
  - id: integer 1..5
  - type: "tfng" or "mcq"
  - prompt: statement (for tfng) or question (for mcq) in English
  - options: for tfng strictly ["TRUE", "FALSE", "NOT GIVEN"]; for mcq 4 options ["A. ...", "B. ...", "C. ...", "D. ..."]
  - correctAnswer: must exactly match one element of options
  - explanation: concise explanation ${expLang} quoting the supporting evidence from the passage.`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                topic: { type: Type.STRING },
                band: { type: Type.STRING },
                wordCount: { type: Type.INTEGER },
                paragraphs: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.INTEGER },
                      type: { type: Type.STRING },
                      prompt: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctAnswer: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                    },
                    required: ['id', 'type', 'prompt', 'options', 'correctAnswer', 'explanation'],
                  },
                },
              },
              required: ['title', 'topic', 'band', 'wordCount', 'paragraphs', 'questions'],
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('Error generating reading passage:', error);
      res.status(500).json({ error: extractErrorMessage(error) });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
