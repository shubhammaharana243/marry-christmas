
export async function onRequestPost(context) {
    try {
        const { name, email, topic, message } =
            await context.request.json();

        // Validate required fields
        if (!name || !email || !message) {
            return Response.json(
                { ok: false, error: "Please fill all required fields." },
                { status: 400 }
            );
        }

        // Get secrets from Cloudflare
        const BOT_TOKEN = context.env.BOT_TOKEN;
        const CHAT_ID = context.env.CHAT_ID;

        if (!BOT_TOKEN || !CHAT_ID) {
            return Response.json(
                { ok: false, error: "Server configuration error." },
                { status: 500 }
            );
        }

        // Prepare Telegram message
        const telegramMessage = `
🎄 NEW WEBSITE MESSAGE

👤 Name: ${name}
📧 Email: ${email}
📌 Topic: ${topic || "Other"}

💬 Message:
${message}
        `;

        // Send message to Telegram
        const telegramResponse = await fetch(
            `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    chat_id: CHAT_ID,
                    text: telegramMessage
                })
            }
        );

        const result = await telegramResponse.json();

        if (!telegramResponse.ok || !result.ok) {
        return Response.json(
            {
                ok: false,
                error: "Telegram delivery failed.",
                telegramStatus: telegramResponse.status,
                telegramDescription: result?.description || "No description"
            },
            { status: 502 }
        );
}

        return Response.json({ ok: true });

    } catch (error) {
        return Response.json(
            { ok: false, error: error?.message || "Something went wrong." },
            { status: 500 }
        );
    }
}
