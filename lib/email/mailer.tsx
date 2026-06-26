import { render, toPlainText } from "@react-email/render";
import nodemailer from "nodemailer";
import { EmailTemplate } from "@/lib/email/template";

const appUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";
const smtpHost = process.env.SMTP_HOST;
const smtpPort = process.env.SMTP_PORT;
const fromAddress = process.env.SMTP_FROM;
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const smtpSecure = process.env.SMTP_SECURE === "true";

let didWarnEmailDisabled = false;

function getTransporter() {
    if (!smtpHost || !smtpPort || !fromAddress) {
        if (!didWarnEmailDisabled) {
            console.warn(
                "Email delivery is disabled. Set SMTP_HOST, SMTP_PORT, and SMTP_FROM to enable auth emails.",
            );
            didWarnEmailDisabled = true;
        }

        return null;
    }

    return nodemailer.createTransport({
        host: smtpHost,
        port: Number(smtpPort),
        secure: smtpSecure,
        auth:
            smtpUser || smtpPass
                ? {
                      user: smtpUser || "",
                      pass: smtpPass || "",
                  }
                : undefined,
    });
}

interface SendEmailOptions {
    to: string;
    subject: string;
    react: React.ReactElement;
}

async function sendEmail({ to, subject, react }: SendEmailOptions) {
    if (!to) {
        return;
    }

    const transporter = getTransporter();

    if (!transporter || !fromAddress) {
        return;
    }

    const html = await render(react);
    const text = toPlainText(html);

    await transporter.sendMail({
        from: fromAddress,
        to,
        subject,
        html,
        text,
    });
}

export async function sendResetPasswordEmail(options: {
    email: string;
    name?: string | null;
    resetUrl: string;
}) {
    await sendEmail({
        to: options.email,
        subject: "Reset your OpenBoxOffice password",
        react: (
            <EmailTemplate
                heading="Reset your password"
                description="We received a request to reset your password. Click the button below to choose a new one."
                note="If you did not request this, you can safely ignore this email."
                ctaLabel="Reset password"
                ctaUrl={options.resetUrl}
                name={options.name}
                baseUrl={appUrl}
            />
        ),
    });
}

export async function sendVerificationEmail(options: {
    email: string;
    name?: string | null;
    verifyUrl: string;
}) {
    await sendEmail({
        to: options.email,
        subject: "Verify your OpenBoxOffice email",
        react: (
            <EmailTemplate
                heading="Verify your email"
                preview="Verify your email address"
                description="Please confirm your email address to keep your account secure and make future account recovery easier."
                note="If you did not create this account, you can ignore this email."
                ctaLabel="Verify email"
                ctaUrl={options.verifyUrl}
                name={options.name}
                baseUrl={appUrl}
            />
        ),
    });
}

export async function sendWelcomeEmail(options: {
    email: string;
    name?: string | null;
}) {
    await sendEmail({
        to: options.email,
        subject: "Welcome to OpenBoxOffice",
        react: (
            <EmailTemplate
                heading="Welcome to OpenBoxOffice"
                description="Your account is ready. To get started, create or join an organization to manage events and tickets."
                note="If you have any questions, feel free to contact us."
                ctaLabel="Finish setup"
                ctaUrl={`${appUrl}/setup`}
                name={options.name}
                baseUrl={appUrl}
            />
        ),
    });
}

export async function sendPasswordResetSuccessEmail(options: {
    email: string;
    name?: string | null;
}) {
    await sendEmail({
        to: options.email,
        subject: "Your OpenBoxOffice password was changed",
        react: (
            <EmailTemplate
                heading="Password updated"
                preview="Your password was changed"
                description="Your password has been successfully changed."
                note="If you did not make this change, please reset your password immediately or contact support."
                ctaLabel="Sign in"
                ctaUrl={`${appUrl}/login`}
                name={options.name}
                baseUrl={appUrl}
            />
        ),
    });
}
