import userModel from "../../modules/users/user.model.js";
import nodemailer from "nodemailer";
import axios from "axios";

const parseRecipients = (value) => {
  if (!value) return [];
  const list = Array.isArray(value) ? value : String(value).split(",");
  return [
    ...new Set(
      list
        .map((entry) =>
          typeof entry === "string"
            ? entry.trim()
            : entry?.email
              ? String(entry.email).trim()
              : ""
        )
        .filter(Boolean)
    ),
  ];
};

const formatAttachmentsForApi = (attachments = []) => {
  if (!Array.isArray(attachments) || attachments.length === 0) return [];
  return attachments
    .map((att) => {
      if (!att) return null;
      const name = att.filename || att.name || "attachment";
      if (Buffer.isBuffer(att.content)) {
        return { name, content: att.content.toString("base64") };
      }
      if (typeof att.content === "string") {
        return {
          name,
          content:
            att.encoding === "base64"
              ? att.content
              : Buffer.from(att.content).toString("base64"),
        };
      }
      if (typeof att.path === "string" && /^https?:\/\//i.test(att.path)) {
        return { name, url: att.path };
      }
      return null;
    })
    .filter(Boolean);
};

// Render Free Web Services block outbound SMTP ports 25/465/587, so HTTPS APIs (port 443) work reliably in production.
const sendViaBrevoApi = async ({
  apiKey,
  senderEmail,
  senderName,
  replyTo,
  toList,
  bccList,
  subject,
  html,
  attachments,
}) => {
  const filteredBcc = bccList.filter((email) => !toList.includes(email));
  const apiAttachments = formatAttachmentsForApi(attachments);

  const payload = {
    sender: { name: senderName, email: senderEmail },
    to: toList.map((email) => ({ email })),
    ...(filteredBcc.length > 0 ? { bcc: filteredBcc.map((email) => ({ email })) } : {}),
    ...(replyTo ? { replyTo: { email: replyTo } } : {}),
    subject,
    htmlContent: html,
    ...(apiAttachments.length > 0 ? { attachment: apiAttachments } : {}),
  };

  const response = await axios.post("https://api.brevo.com/v3/smtp/email", payload, {
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    timeout: 10000,
  });

  console.log(`Email sent via Brevo HTTPS API → ${toList.join(", ")}`);
  return response.data;
};

const sendViaResendApi = async ({
  apiKey,
  senderEmail,
  senderName,
  replyTo,
  toList,
  bccList,
  subject,
  html,
  attachments,
}) => {
  const filteredBcc = bccList.filter((email) => !toList.includes(email));
  const apiAttachments = formatAttachmentsForApi(attachments)
    .filter((att) => att.content)
    .map((att) => ({ filename: att.name, content: att.content }));

  const payload = {
    from: `${senderName} <${senderEmail}>`,
    to: toList,
    ...(filteredBcc.length > 0 ? { bcc: filteredBcc } : {}),
    ...(replyTo ? { reply_to: replyTo } : {}),
    subject,
    html,
    ...(apiAttachments.length > 0 ? { attachments: apiAttachments } : {}),
  };

  const response = await axios.post("https://api.resend.com/emails", payload, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    timeout: 10000,
  });

  console.log(` Email sent via Resend HTTPS API → ${toList.join(", ")}`);
  return response.data;
};

const buildTransporterOptions = ({ authUser, authPass, config, useStartTls = false }) => {
  const isGmail =
    config?.provider?.toLowerCase().trim() === "gmail" ||
    authUser.toLowerCase().includes("@gmail.com");

  const timeoutOptions = {
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
  };

  if (isGmail) {
    return {
      isGmail: true,
      options: {
        host: "smtp.gmail.com",
        port: useStartTls ? 587 : 465,
        secure: !useStartTls,
        ...(useStartTls ? { requireTLS: true } : {}),
        family: 4,
        auth: {
          user: authUser,
          pass: authPass,
        },
        ...timeoutOptions,
      },
    };
  }

  const host = config?.smtpHost || "smtp.hostinger.com";
  const port = Number(config?.smtpPort) || 465;
  const secure =
    port === 465
      ? true
      : port === 587
        ? false
        : config?.smtpSecure !== undefined
          ? Boolean(config.smtpSecure)
          : port === 465;

  return {
    isGmail: false,
    options: {
      host,
      port,
      secure,
      family: 4,
      auth: {
        user: authUser,
        pass: authPass,
      },
      tls: {
        rejectUnauthorized: false,
      },
      ...timeoutOptions,
    },
  };
};

export const sendEmail = async ({
  companyCode,
  from,
  to,
  bcc,
  subject,
  html,
  attachments,
}) => {
  try {
    if (!to) throw new Error("Recipient email missing");

    const admin = await userModel
      .findOne({
        companyCode,
        role: "SuperAdmin",
      })
      .lean();

    if (!admin) throw new Error("SuperAdmin not found");

    const config = admin.emailConfig;

    const authUser = config?.authEmail || process.env.EMAIL_USER;
    const authPass = config?.authPassword || process.env.EMAIL_PASS;
    const senderName = admin.organizationName || "HireTrack";

    const toList = parseRecipients(to);
    if (toList.length === 0) throw new Error("Recipient email missing");
    const bccList = parseRecipients(bcc || authUser);

    const brevoApiKey = process.env.BREVO_API_KEY?.trim();
    const resendApiKey = process.env.RESEND_API_KEY?.trim();

    if (brevoApiKey) {
      const brevoSender =
        process.env.BREVO_SENDER_EMAIL?.trim() || authUser || admin.businessEmail;
      if (!brevoSender) {
        throw new Error("BREVO_SENDER_EMAIL or EMAIL_USER missing for Brevo API");
      }
      try {
        return await sendViaBrevoApi({
          apiKey: brevoApiKey,
          senderEmail: brevoSender,
          senderName,
          replyTo: from && from !== brevoSender ? from : undefined,
          toList,
          bccList,
          subject,
          html,
          attachments,
        });
      } catch (apiErr) {
        const detail = apiErr?.response?.data?.message || apiErr.message;
        console.warn(` Brevo HTTPS API failed (${detail})${authUser && authPass ? ", falling back to SMTP..." : ""}`);
        if (!authUser || !authPass) {
          throw new Error(detail);
        }
      }
    }

    if (resendApiKey) {
      const resendSender =
        process.env.RESEND_FROM_EMAIL?.trim() || authUser || "onboarding@resend.dev";
      try {
        return await sendViaResendApi({
          apiKey: resendApiKey,
          senderEmail: resendSender,
          senderName,
          replyTo: from && from !== resendSender ? from : undefined,
          toList,
          bccList,
          subject,
          html,
          attachments,
        });
      } catch (apiErr) {
        const detail = apiErr?.response?.data?.message || apiErr.message;
        console.warn(`⚠️ Resend HTTPS API failed (${detail})${authUser && authPass ? ", falling back to SMTP..." : ""}`);
        if (!authUser || !authPass) {
          throw new Error(detail);
        }
      }
    }

    if (!authUser || !authPass) {
      throw new Error(
        "SMTP config missing (neither BREVO_API_KEY/RESEND_API_KEY nor SMTP credentials provided)"
      );
    }

    const mailOptions = {
      from: `"${senderName}" <${authUser}>`,
      ...(from && from !== authUser ? { replyTo: from } : {}),
      to: toList.join(", "),
      bcc: bccList.join(", "),
      subject,
      html,
      attachments: attachments || [],
    };

    const primary = buildTransporterOptions({
      authUser,
      authPass,
      config,
      useStartTls: false,
    });

    try {
      const transporter = nodemailer.createTransport(primary.options);
      const info = await transporter.sendMail(mailOptions);
      console.log(`Email sent → ${to}`);
      return info;
    } catch (primaryErr) {
      // Fallback for Gmail: try STARTTLS on port 587 if port 465 was blocked/timed out
      if (primary.isGmail) {
        console.warn(
          ` Gmail port 465 failed (${primaryErr.message}), retrying port 587 STARTTLS...`
        );
        const fallback = buildTransporterOptions({
          authUser,
          authPass,
          config,
          useStartTls: true,
        });
        const fallbackTransporter = nodemailer.createTransport(fallback.options);
        const info = await fallbackTransporter.sendMail(mailOptions);
        console.log(` Email sent via 587 → ${to}`);
        return info;
      }
      throw primaryErr;
    }
  } catch (error) {
    console.error(" Email Error:", error.message);
    throw error;
  }
};
