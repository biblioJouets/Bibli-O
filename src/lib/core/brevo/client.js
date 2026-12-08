// src/lib/core/brevo/client.js
import * as Brevo from '@getbrevo/brevo';

function brevoApiKey() {
  return (process.env.BREVO_API_KEY || "").trim().replace(/^['"]|['"]$/g, "");
}

function applyBrevoKey(api) {
  const key = brevoApiKey();
  if (!key) {
    const error = new Error("BREVO_API_KEY absente");
    error.status = 500;
    throw error;
  }
  api.setApiKey(Brevo.TransactionalEmailsApiApiKeys.apiKey, key);
}

const apiInstance = new Brevo.TransactionalEmailsApi();

/**
 * Envoie un email transactionnel via un Template Brevo
 * @param {string} toEmail - Email du destinataire (Client)
 * @param {number} templateId - ID du template créé dans l'interface Brevo
 * @param {object} params - Variables à injecter (ex: { PRENOM: 'Lucas', URL_SUIVI: '...' })
 * @param {string} [attachmentUrl] - (Optionnel) URL d'un PDF à joindre (ex: étiquette retour)
 */
export const sendBrevoTemplate = async (toEmail, templateId, params = {}, attachmentUrl = null) => {
  const sendSmtpEmail = new Brevo.SendSmtpEmail();

  sendSmtpEmail.to = [{ email: toEmail }];
  sendSmtpEmail.templateId = Number(templateId); // Sécurité : on force le type nombre
  sendSmtpEmail.params = params;

  // Gestion des pièces jointes
  if (attachmentUrl) {
    sendSmtpEmail.attachment = [{ url: attachmentUrl }];
  }

  try {
    applyBrevoKey(apiInstance);
    console.log(`[DEBUG] Tentative envoi avec clé : ${brevoApiKey() ? "PRÉSENTE" : "ABSENTE"}`);

    const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
    const messageId = data.messageId || data.body?.messageId;
    console.log(`[BREVO] Succès. ID: ${messageId}`);
    return { success: true, messageId };

  } catch (error) {
    const details = error.response?.data || error.response?.body || null;
    console.error('🔴 [BREVO] ERREUR SYSTÈME :');
    console.error('👉 Message:', error.message);
    if (details) console.error('👉 Réponse Brevo:', JSON.stringify(details));

    return { success: false, error: error.message, details };
  }
};

/**
 * Fonction de test pour vérifier la connexion
 */
export const testBrevoConnection = async () => {
    try {
        // Note: getAccount est dans AccountApi, pas TransactionalEmailsApi
        const accountApi = new Brevo.AccountApi();
        accountApi.setApiKey(Brevo.AccountApiApiKeys.apiKey, brevoApiKey());
        
        const data = await accountApi.getAccount();
        console.log("[BREVO] Connexion réussie. Compte :", data.email);
        return true;
    } catch (error) {
        console.error("[BREVO] Erreur de connexion :", error.response ? error.response.body : error);
        return false;
    }
}

/**
 * Envoie un e-mail transactionnel HTML (sans template Brevo).
 */
export const sendBrevoHtml = async ({ toEmail, toName, subject, html, text }) => {
  if (!toEmail) return { success: false, error: "Destinataire manquant" };

  const sendSmtpEmail = new Brevo.SendSmtpEmail();
  sendSmtpEmail.sender = {
    name: process.env.BREVO_SENDER_NAME || "Bibli'o Jouets",
    email: process.env.BREVO_SENDER_EMAIL,
  };
  sendSmtpEmail.to = [{ email: toEmail, name: toName || undefined }];
  sendSmtpEmail.subject = subject;
  sendSmtpEmail.htmlContent = html;
  if (text) sendSmtpEmail.textContent = text;

  try {
    applyBrevoKey(apiInstance);
    const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
    const messageId = data.messageId || data.body?.messageId;
    console.log(`[BREVO] HTML envoyé. ID: ${messageId}`);
    return { success: true, messageId };
  } catch (error) {
    console.error("[BREVO] Erreur envoi HTML:", error.message);
    return { success: false, error: error.message };
  }
};

export const sendResetEmail = async (email, resetUrl) => {
  const TEMPLATE_ID = 10; 

  const params = {
    RESET_LINK: resetUrl, // Doit correspondre à {{ params.RESET_LINK }} dans ton template Brevo
  };

  return await sendBrevoTemplate(email, TEMPLATE_ID, params);
};