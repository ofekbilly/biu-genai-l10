const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const MAX_NAME_LENGTH = 40;

const TOPICS = {
  ai: {
    title: "בינה מלאכותית יוצרת",
    items: [
      "מודלי שפה מייצרים טקסט על ידי חיזוי הטוקן הבא",
      "הנחיה טובה כוללת הקשר, מטרה ודוגמה",
      "תמיד כדאי לבדוק את התוצאה לפני שמשתמשים בה",
    ],
  },
  cloud: {
    title: "מחשוב ענן",
    items: [
      "Worker רץ בשרתי הקצה של Cloudflare, קרוב למשתמש",
      "אין שרת לתחזק: מעלים קוד והוא זמין בכתובת ציבורית",
      "Tunnel חושף שרת מקומי בלי לפתוח פורטים בנתב",
    ],
  },
  web: {
    title: "פיתוח Full Stack",
    items: [
      "צד לקוח: HTML, CSS ו-JavaScript שרצים בדפדפן",
      "צד שרת: קוד שמקבל בקשה ומחזיר JSON",
      "CORS קובע אילו אתרים רשאים לקרוא את התשובה",
    ],
  },
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const base = {
      course: "Generative AI - L10 Full Stack",
      server: "Cloudflare Workers",
      timestamp: new Date().toISOString(),
    };

    if (request.method !== "GET") {
      return json(
        { message: "השרת תומך רק בבקשות GET", ...base, details: [] },
        405,
        { Allow: "GET, OPTIONS" },
      );
    }

    // Examples: /?topic=ai   /?name=Ofek   /?name=Ofek&topic=cloud
    const params = new URL(request.url).searchParams;
    const name = (params.get("name") ?? "").trim().slice(0, MAX_NAME_LENGTH);
    const topicKey = (params.get("topic") ?? "").trim().toLowerCase();
    const topic = Object.hasOwn(TOPICS, topicKey) ? TOPICS[topicKey] : null;

    const greeting = name ? `שלום ${name}!` : "שלום!";
    let body = "התשובה הזאת הגיעה משרת בענן.";
    if (topic) {
      body = `הנה כמה דברים על ${topic.title}.`;
    } else if (topicKey) {
      body = "הנושא שביקשת לא נמצא. אלה הנושאים הזמינים.";
    }

    return json({
      message: `${greeting} ${body}`,
      ...base,
      topic: topic ? topicKey : null,
      details: topic
        ? topic.items
        : Object.entries(TOPICS).map(([key, t]) => `${t.title} (topic=${key})`),
    });
  },
};
