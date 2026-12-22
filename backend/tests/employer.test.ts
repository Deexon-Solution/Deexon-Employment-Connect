import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { addEmployerDocumentMetadata } from "../src/modules/employer/employer-documents.service.js";
import {
  PASSWORD,
  addVerificationDocument,
  businessProfile,
  completeProfile,
  registerEmployer,
  verifyEmployer,
} from "./helpers.js";
import { signUp } from "./sign-up.js";

const pdf = Buffer.from("%PDF-1.4\n% test document\n");

async function registerSeeker(email = "seeker@example.com") {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register/seeker", {
    fullName: "Test Seeker",
    email,
    password: PASSWORD,
  });
  return agent;
}

describe("employer profile", () => {
  it("returns a blank prefill profile right after registration", async () => {
    const agent = await registerEmployer("blank@example.com");

    const response = await agent.get("/v1/employer/me").expect(200);
    expect(response.body).toMatchObject({
      businessName: businessProfile.businessName,
      verificationStatus: "NOT_SUBMITTED",
      documents: [],
      averageRating: 0,
      reviewCount: 0,
    });
  });

  it("updates the profile and rejects an invalid Nigerian phone number", async () => {
    const agent = await registerEmployer("update@example.com");
    await completeProfile(agent);

    const profile = await agent.get("/v1/employer/me").expect(200);
    expect(profile.body).toMatchObject({
      city: businessProfile.city,
      contactPhone: businessProfile.contactPhone,
      website: businessProfile.website,
    });

    const invalid = await agent
      .put("/v1/employer/me")
      .send({ ...businessProfile, contactPhone: "12345" })
      .expect(422);
    expect(invalid.body.code).toBe("VALIDATION_ERROR");
    expect(invalid.body.details.contactPhone).toBeDefined();
  });

  it("accepts multipart document uploads and rejects bad files", async () => {
    const agent = await registerEmployer("uploads@example.com");

    const uploaded = await agent
      .post("/v1/employer/me/documents")
      .field("name", "CAC certificate.pdf")
      .field("kind", "CAC_CERTIFICATE")
      .attach("file", pdf, { filename: "cac.pdf", contentType: "application/pdf" })
      .expect(201);
    expect(uploaded.body).toMatchObject({ kind: "CAC_CERTIFICATE", status: "UPLOADED" });

    const wrongType = await agent
      .post("/v1/employer/me/documents")
      .field("name", "notes.txt")
      .field("kind", "OTHER")
      .attach("file", Buffer.from("plain text"), {
        filename: "notes.txt",
        contentType: "text/plain",
      })
      .expect(422);
    expect(wrongType.body.code).toBe("VALIDATION_ERROR");

    const tooLarge = Buffer.concat([pdf, Buffer.alloc(5 * 1024 * 1024)]);
    const oversized = await agent
      .post("/v1/employer/me/documents")
      .field("name", "big.pdf")
      .field("kind", "OTHER")
      .attach("file", tooLarge, { filename: "big.pdf", contentType: "application/pdf" })
      .expect(422);
    expect(oversized.body.code).toBe("VALIDATION_ERROR");
  });

  it("accepts the contract's metadata-only document payload", async () => {
    const agent = await registerEmployer("metadata@example.com");
    const response = await agent
      .post("/v1/employer/me/documents")
      .send({ name: "CAC certificate.pdf", kind: "CAC_CERTIFICATE", size: 1024 })
      .expect(201);
    expect(response.body.status).toBe("UPLOADED");
  });

  it("rejects metadata-only documents outside development and test", async () => {
    await expect(
      addEmployerDocumentMetadata(
        "usr-any",
        { name: "CAC certificate.pdf", kind: "CAC_CERTIFICATE", size: 1024 },
        "production",
      ),
    ).rejects.toMatchObject({ status: 422, code: "VALIDATION_ERROR" });
  });

  it("requires details and documents before verification can be submitted", async () => {
    const agent = await registerEmployer("submit@example.com");

    const missingDetails = await agent.post("/v1/employer/me/verification/submit").expect(422);
    expect(missingDetails.body.details.business).toBeDefined();

    await completeProfile(agent);
    const missingDocuments = await agent.post("/v1/employer/me/verification/submit").expect(422);
    expect(missingDocuments.body.details.documents).toBeDefined();

    await addVerificationDocument(agent);
    const submitted = await agent.post("/v1/employer/me/verification/submit").expect(200);
    expect(submitted.body.verificationStatus).toBe("PENDING");

    const conflict = await agent.post("/v1/employer/me/verification/submit").expect(409);
    expect(conflict.body.code).toBe("CONFLICT");
  });

  it("lets the dev admin verify the business", async () => {
    const agent = await registerEmployer("dev-verify@example.com");
    await completeProfile(agent);
    await addVerificationDocument(agent);
    await verifyEmployer(agent);

    const profile = await agent.get("/v1/employer/me").expect(200);
    expect(profile.body.verificationStatus).toBe("VERIFIED");
  });

  it("blocks guests and seekers from employer routes", async () => {
    const guest = await request(app).get("/v1/employer/me").expect(401);
    expect(guest.body.code).toBe("AUTH_REQUIRED");

    const seeker = await registerSeeker("not-employer@example.com");
    const denied = await seeker.get("/v1/employer/me").expect(403);
    expect(denied.body.code).toBe("ROLE_NOT_ALLOWED");
  });
});
