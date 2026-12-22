import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { PASSWORD, createLiveVacancy, createVerifiedEmployer } from "./helpers.js";
import { signUp } from "./sign-up.js";

async function registerSeeker(email = "saver@example.com") {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register/seeker", {
    fullName: "Save Seeker",
    email,
    password: PASSWORD,
  });
  return agent;
}

const profile = {
  phone: "+2348012345678",
  location: "Lagos",
  experience: "Two years building web interfaces.",
  education: "B.Sc. Computer Science",
  needsAccommodation: true,
  availableFrom: "2027-01-15",
  skills: ["React", "TypeScript"],
  preferredCategories: ["Technology"],
};

describe("saved vacancies", () => {
  it("supports desired-state save and unsave with seeker flags", async () => {
    const employer = await createVerifiedEmployer("saved-employer@example.com");
    const vacancy = await createLiveVacancy(employer);
    const seeker = await registerSeeker();

    const saved = await seeker.put(`/v1/me/saved-vacancies/${vacancy.id}`).expect(200);
    expect(saved.body).toEqual({ saved: true });
    await seeker.put(`/v1/me/saved-vacancies/${vacancy.id}`).expect(200);

    const ids = await seeker.get("/v1/me/saved-vacancy-ids").expect(200);
    expect(ids.body.ids).toEqual([vacancy.id]);

    const list = await seeker.get("/v1/me/saved-vacancies").expect(200);
    expect(list.body.items).toHaveLength(1);
    expect(list.body.items[0]).toMatchObject({ id: vacancy.id, saved: true });

    const detail = await seeker.get(`/v1/vacancies/${vacancy.id}`).expect(200);
    expect(detail.body.saved).toBe(true);

    const removed = await seeker.delete(`/v1/me/saved-vacancies/${vacancy.id}`).expect(200);
    expect(removed.body).toEqual({ saved: false });
    const empty = await seeker.get("/v1/me/saved-vacancy-ids").expect(200);
    expect(empty.body.ids).toEqual([]);
  });

  it("applies public search filters to the saved list", async () => {
    const employer = await createVerifiedEmployer("filter-employer@example.com");
    const vacancy = await createLiveVacancy(employer);
    const seeker = await registerSeeker("filter@example.com");
    await seeker.put(`/v1/me/saved-vacancies/${vacancy.id}`).expect(200);

    const miss = await seeker.get("/v1/me/saved-vacancies?location=Abuja").expect(200);
    expect(miss.body.items).toEqual([]);
    const hit = await seeker.get("/v1/me/saved-vacancies?location=Lagos").expect(200);
    expect(hit.body.items).toHaveLength(1);
  });
});

describe("matches", () => {
  it("scores, explains and filters matches using the seeker profile", async () => {
    const employer = await createVerifiedEmployer("match-employer@example.com");
    const good = await createLiveVacancy(employer);
    const far = await createLiveVacancy(employer, {
      title: "Operations Assistant",
      category: "Operations",
      location: "Abuja",
      accommodation: {
        provided: false,
        sharing: "shared",
        cost: "free",
        distance: "on_site",
        meals: false,
        utilities: false,
        transport: false,
      },
    });
    const seeker = await registerSeeker("match@example.com");
    await seeker.patch("/v1/me/seeker-profile").send(profile).expect(200);

    const matches = await seeker.get("/v1/me/matches").expect(200);
    expect(matches.body.items).toHaveLength(1);
    expect(matches.body.items[0]).toMatchObject({
      vacancy: { id: good.id, saved: false },
      score: 11,
      reasons: [
        "Preferred category",
        "Near your location",
        "Matches your skills",
        "Accommodation provided",
      ],
    });

    const all = await seeker.get("/v1/me/matches?showAll=true").expect(200);
    expect(all.body.items.map((item: { vacancy: { id: string } }) => item.vacancy.id)).toEqual([
      good.id,
      far.id,
    ]);
  });

  it("excludes vacancies the seeker already applied to", async () => {
    const employer = await createVerifiedEmployer("exclude-employer@example.com");
    const vacancy = await createLiveVacancy(employer);
    const seeker = await registerSeeker("applied-match@example.com");
    await seeker.patch("/v1/me/seeker-profile").send(profile).expect(200);
    const session = await seeker.get("/v1/me").expect(200);
    await prisma.application.create({
      data: { jobId: vacancy.id as string, seekerId: session.body.user.id as string },
    });

    const matches = await seeker.get("/v1/me/matches").expect(200);
    expect(matches.body.items).toEqual([]);
  });
});
