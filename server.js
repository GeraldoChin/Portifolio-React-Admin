import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import nodemailer from "nodemailer";

// Loads a local .env without exposing SMTP credentials to the browser bundle.
try {
  const envFile = await readFile(new URL("./.env", import.meta.url), "utf8");
  for (const line of envFile.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/i);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^(["'])(.*)\1$/, "$2");
    }
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const port = Number(process.env.PORT || 5000);
const maxBodyBytes = 10_000;
const recentSubmissions = new Map();

function respond(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (Buffer.byteLength(body) > maxBodyBytes) {
        reject(Object.assign(new Error("Corpo demasiado grande"), { status: 413 }));
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(Object.assign(new Error("JSON inválido"), { status: 400 }));
      }
    });
    request.on("error", reject);
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

const acknowledgmentTemplates = {
  pt: {
    subject: "Confirmação de receção do seu pedido de contacto",
    footer: "Portefólio de Geraldo Chin",
    text: ({ name, subject }) => `Olá ${name},\n\nConfirmamos a receção do seu pedido de contacto com o assunto “${subject}”. A sua mensagem foi registada e será analisada. Entraremos em contacto consigo assim que possível.\n\nCom os melhores cumprimentos,\nGeraldo Chin`,
    html: ({ name, subject }) => `<p>Olá ${escapeHtml(name)},</p><p>Confirmamos a receção do seu pedido de contacto com o assunto <strong>“${escapeHtml(subject)}”</strong>.</p><p>A sua mensagem foi registada e será analisada. Entraremos em contacto consigo assim que possível.</p><p>Com os melhores cumprimentos,<br><strong>Geraldo Chin</strong></p>`,
  },
  en: {
    subject: "We have received your contact request",
    footer: "Geraldo Chin's portfolio",
    text: ({ name, subject }) => `Hello ${name},\n\nThis is to confirm that we have received your contact request regarding “${subject}”. Your message has been recorded and will be reviewed. We will get back to you as soon as possible.\n\nKind regards,\nGeraldo Chin`,
    html: ({ name, subject }) => `<p>Hello ${escapeHtml(name)},</p><p>This is to confirm that we have received your contact request regarding <strong>“${escapeHtml(subject)}”</strong>.</p><p>Your message has been recorded and will be reviewed. We will get back to you as soon as possible.</p><p>Kind regards,<br><strong>Geraldo Chin</strong></p>`,
  },
  es: {
    subject: "Confirmación de recepción de su solicitud de contacto",
    footer: "Portafolio de Geraldo Chin",
    text: ({ name, subject }) => `Hola ${name},\n\nConfirmamos la recepción de su solicitud de contacto sobre “${subject}”. Su mensaje ha sido registrado y será revisado. Nos pondremos en contacto con usted lo antes posible.\n\nAtentamente,\nGeraldo Chin`,
    html: ({ name, subject }) => `<p>Hola ${escapeHtml(name)},</p><p>Confirmamos la recepción de su solicitud de contacto sobre <strong>“${escapeHtml(subject)}”</strong>.</p><p>Su mensaje ha sido registrado y será revisado. Nos pondremos en contacto con usted lo antes posible.</p><p>Atentamente,<br><strong>Geraldo Chin</strong></p>`,
  },
};

const server = createServer(async (request, response) => {
  const origin = request.headers.origin;
  const allowedOrigin = process.env.WEB_ORIGIN;
  if (origin && allowedOrigin && origin !== allowedOrigin) {
    return respond(response, 403, { error: "Origem não autorizada." });
  }

  if (request.method === "OPTIONS") {
    if (origin) response.setHeader("Access-Control-Allow-Origin", allowedOrigin || origin);
    response.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type");
    response.writeHead(204).end();
    return;
  }

  if (request.method !== "POST" || request.url !== "/api/contact") {
    return respond(response, 404, { error: "Rota não encontrada." });
  }
  if (origin) response.setHeader("Access-Control-Allow-Origin", allowedOrigin || origin);

  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const contactTo = process.env.CONTACT_TO;
  if (!smtpHost || !smtpUser || !smtpPass || !contactTo) {
    return respond(response, 503, { error: "O serviço de email ainda não está configurado." });
  }

  try {
    const clientKey = request.headers["x-forwarded-for"] || request.socket.remoteAddress || "unknown";
    const lastSubmission = recentSubmissions.get(clientKey) || 0;
    if (Date.now() - lastSubmission < 30_000) {
      return respond(response, 429, { error: "Aguarde um pouco antes de enviar outra mensagem." });
    }

    const { name, email, subject, message, website, language } = await readJson(request);
    if (website) return respond(response, 200, { ok: true }); // Honeypot for bots.
    const clean = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";
    const senderName = clean(name, 100).replace(/[\r\n]+/g, " ");
    const senderEmail = clean(email, 254);
    const mailSubject = clean(subject, 160).replace(/[\r\n]+/g, " ");
    const mailMessage = clean(message, 5000);
    if (!senderName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail) || !mailSubject || !mailMessage) {
      return respond(response, 400, { error: "Preencha todos os campos com dados válidos." });
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: smtpUser, pass: smtpPass },
    });
    const fromAddress = process.env.MAIL_FROM || smtpUser;
    const safeName = escapeHtml(senderName);
    const safeEmail = escapeHtml(senderEmail);
    const safeSubject = escapeHtml(mailSubject);
    const safeMessage = escapeHtml(mailMessage).replace(/\r?\n/g, "<br>");
    const receivedAt = new Date().toLocaleString("pt-MZ", { timeZone: "Africa/Maputo" });
    const selectedLanguage = ["pt", "en", "es"].includes(language) ? language : "en";
    const acknowledgment = acknowledgmentTemplates[selectedLanguage];

    await transporter.sendMail({
      from: { name: "Geraldo Chin", address: fromAddress },
      to: contactTo,
      replyTo: { name: senderName, address: senderEmail },
      subject: `Novo pedido de contacto: ${mailSubject}`,
      text: `NOVO PEDIDO DE CONTACTO\n\nNome: ${senderName}\nEmail: ${senderEmail}\nAssunto: ${mailSubject}\nIdioma selecionado: ${selectedLanguage.toUpperCase()}\nRecebido em: ${receivedAt}\n\nMensagem:\n${mailMessage}`,
      html: `<div style="font-family:Arial,sans-serif;color:#172033;line-height:1.6;max-width:640px;margin:auto"><h2 style="color:#6d45dc">Novo pedido de contacto</h2><table style="width:100%;border-collapse:collapse"><tr><th align="left" style="padding:8px;border-bottom:1px solid #ddd">Nome</th><td style="padding:8px;border-bottom:1px solid #ddd">${safeName}</td></tr><tr><th align="left" style="padding:8px;border-bottom:1px solid #ddd">Email</th><td style="padding:8px;border-bottom:1px solid #ddd"><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr><tr><th align="left" style="padding:8px;border-bottom:1px solid #ddd">Assunto</th><td style="padding:8px;border-bottom:1px solid #ddd">${safeSubject}</td></tr><tr><th align="left" style="padding:8px;border-bottom:1px solid #ddd">Idioma</th><td style="padding:8px;border-bottom:1px solid #ddd">${selectedLanguage.toUpperCase()}</td></tr><tr><th align="left" style="padding:8px;border-bottom:1px solid #ddd">Recebido em</th><td style="padding:8px;border-bottom:1px solid #ddd">${escapeHtml(receivedAt)}</td></tr></table><h3>Mensagem</h3><p>${safeMessage}</p></div>`,
    });

    await transporter.sendMail({
      from: { name: "Geraldo Chin", address: fromAddress },
      to: senderEmail,
      replyTo: { name: "Geraldo Chin", address: contactTo },
      subject: acknowledgment.subject,
      text: acknowledgment.text({ name: senderName, subject: mailSubject }),
      html: `<div style="font-family:Arial,sans-serif;color:#172033;line-height:1.7;max-width:600px;margin:auto;padding:24px"><div style="border-top:4px solid #8b5cf6;padding-top:20px">${acknowledgment.html({ name: senderName, subject: mailSubject })}</div><hr style="border:0;border-top:1px solid #e5e7eb;margin-top:28px"><small style="color:#64748b">${escapeHtml(acknowledgment.footer)}</small></div>`,
    });
    recentSubmissions.set(clientKey, Date.now());
    return respond(response, 200, { ok: true, message: "Mensagem enviada com sucesso." });
  } catch (error) {
    console.error("Falha ao enviar email de contacto:", error.message);
    return respond(response, error.status || 500, {
      error: error.status === 400 || error.status === 413 ? error.message : "Não foi possível enviar a mensagem. Tente novamente mais tarde.",
    });
  }
});

server.listen(port, () => console.log(`API de contacto disponível na porta ${port}.`));
