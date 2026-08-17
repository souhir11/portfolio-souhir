import { NextResponse } from "next/server";
import { Resend } from "resend";

const MAX_NAME_LENGTH = 120;
const MIN_MESSAGE_LENGTH = 10;
const MAX_MESSAGE_LENGTH = 5000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const rateLimitStore = new Map<string, number[]>();

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  company?: unknown;
};

const genericErrorMessage =
  "Une erreur est survenue lors de l'envoi. Veuillez réessayer.";
const serviceUnavailableMessage =
  "Le service de contact est temporairement indisponible.";
const isDevelopment = process.env.NODE_ENV !== "production";

function getDetailedErrorPayload(
  message: string,
  details?: Record<string, unknown>,
) {
  if (!isDevelopment) {
    return { success: false, error: message };
  }

  return {
    success: false,
    error: message,
    details,
  };
}

function getResendErrorDetails(error: unknown) {
  if (!error || typeof error !== "object") {
    return undefined;
  }

  const resendError = error as {
    message?: unknown;
    name?: unknown;
    code?: unknown;
    status?: unknown;
    statusCode?: unknown;
  };

  return {
    message:
      typeof resendError.message === "string" ? resendError.message : undefined,
    name: typeof resendError.name === "string" ? resendError.name : undefined,
    code: typeof resendError.code === "string" ? resendError.code : undefined,
    status:
      typeof resendError.status === "number" ? resendError.status : undefined,
    statusCode:
      typeof resendError.statusCode === "number"
        ? resendError.statusCode
        : undefined,
  };
}

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(clientIp: string) {
  const now = Date.now();
  const recentRequests =
    rateLimitStore
      .get(clientIp)
      ?.filter((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS) ?? [];

  if (recentRequests.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(clientIp, recentRequests);
    return true;
  }

  recentRequests.push(now);
  rateLimitStore.set(clientIp, recentRequests);
  return false;
}

function methodNotAllowed() {
  return NextResponse.json(
    { success: false, error: "Méthode non autorisée." },
    { status: 405 },
  );
}

export async function POST(request: Request) {
  console.log("Contact API called");

  let payload: ContactPayload;

  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    console.error("Contact API JSON parsing failed");
    return NextResponse.json(
      { success: false, error: "Requête invalide." },
      { status: 400 },
    );
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const message =
    typeof payload.message === "string" ? payload.message.trim() : "";
  const company =
    typeof payload.company === "string" ? payload.company.trim() : "";

  if (company) {
    console.warn("Contact API honeypot triggered");
    return NextResponse.json(
      { success: false, error: genericErrorMessage },
      { status: 400 },
    );
  }

  if (isRateLimited(getClientIp(request))) {
    console.warn("Contact API rate limit exceeded");
    return NextResponse.json(
      {
        success: false,
        error: "Trop de tentatives. Veuillez réessayer plus tard.",
      },
      { status: 429 },
    );
  }

  if (!name || !email || !message) {
    return NextResponse.json(
      { success: false, error: "Ce champ est obligatoire." },
      { status: 400 },
    );
  }

  if (!emailPattern.test(email)) {
    return NextResponse.json(
      { success: false, error: "Veuillez saisir une adresse email valide." },
      { status: 400 },
    );
  }

  if (name.length > MAX_NAME_LENGTH) {
    return NextResponse.json(
      { success: false, error: "Le nom est trop long." },
      { status: 400 },
    );
  }

  if (message.length < MIN_MESSAGE_LENGTH) {
    return NextResponse.json(
      {
        success: false,
        error: "Le message doit contenir au moins 10 caractères.",
      },
      { status: 400 },
    );
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { success: false, error: "Le message est trop long." },
      { status: 400 },
    );
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const contactEmail = process.env.CONTACT_EMAIL?.trim();
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Portfolio Contact <onboarding@resend.dev>";
  const to = contactEmail ? [contactEmail] : [];

  console.log("RESEND_API_KEY présente :", Boolean(resendApiKey));
  console.log("CONTACT_EMAIL présente :", Boolean(contactEmail));
  console.log("Resend from:", from);
  console.log("Resend to:", to);

  if (!resendApiKey) {
    console.error("RESEND_API_KEY is missing");
    return NextResponse.json(
      getDetailedErrorPayload(serviceUnavailableMessage, {
        reason: "RESEND_API_KEY is missing",
      }),
      { status: 500 },
    );
  }

  if (!contactEmail) {
    console.error("CONTACT_EMAIL is missing");
    return NextResponse.json(
      getDetailedErrorPayload(serviceUnavailableMessage, {
        reason: "CONTACT_EMAIL is missing",
      }),
      { status: 500 },
    );
  }

  if (!emailPattern.test(contactEmail)) {
    console.error("CONTACT_EMAIL is invalid");
    return NextResponse.json(
      getDetailedErrorPayload(serviceUnavailableMessage, {
        reason: "CONTACT_EMAIL is invalid",
      }),
      { status: 500 },
    );
  }

  const resend = new Resend(resendApiKey);

  try {
    const { data, error } = await resend.emails.send({
      from,
      to,
      replyTo: email,
      subject: "Nouveau message depuis mon portfolio",
      html: `
        <div>
          <h1>Nouveau message depuis le portfolio</h1>
          <p><strong>Nom :</strong> ${name}</p>
          <p><strong>Email :</strong> ${email}</p>
          <p><strong>Message :</strong></p>
          <p>${message.replace(/\n/g, "<br />")}</p>
        </div>
      `,
      text: [
        "Nouveau message depuis le portfolio",
        "",
        "Nom :",
        name,
        "",
        "Email :",
        email,
        "",
        "Message :",
        message,
      ].join("\n"),
    });

    console.log("RESEND DATA:", data ? { id: data.id ?? null } : null);

    if (error) {
      console.error("RESEND ERROR:", error);
      const resendErrorDetails = getResendErrorDetails(error);

      console.error("Resend error details:", resendErrorDetails);
      return NextResponse.json(
        getDetailedErrorPayload("L'envoi de l'e-mail a échoué.", {
          resend: resendErrorDetails,
        }),
        { status: 500 },
      );
    }

    if (!data?.id) {
      console.error("Resend returned no email id", { data });
      return NextResponse.json(
        getDetailedErrorPayload("L'envoi de l'e-mail a échoué.", {
          resend: {
            reason: "No email ID returned",
          },
        }),
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, id: data.id });
  } catch (error) {
    console.error("Unexpected contact API error:", error);
    return NextResponse.json(
      getDetailedErrorPayload(genericErrorMessage, {
        reason: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 500 },
    );
  }
}

export function GET() {
  return methodNotAllowed();
}

export function PUT() {
  return methodNotAllowed();
}

export function PATCH() {
  return methodNotAllowed();
}

export function DELETE() {
  return methodNotAllowed();
}
