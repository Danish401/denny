import ClientAboutView from "@/components/client-view/about";
import ClientContactView from "@/components/client-view/contact";
import ClientExperienceAndEducationView from "@/components/client-view/experience";
import ClientHomeView from "@/components/client-view/home";
import ClientProjectView from "@/components/client-view/project";

import connectToDB from "@/database";
import HomeModel from "@/models/Home";
import AboutModel from "@/models/About";
import ExperienceModel from "@/models/Experience";
import EducationModel from "@/models/Education";
import ProjectModel from "@/models/Project";

// Always render fresh on every request (never cache / never statically build).
export const dynamic = "force-dynamic";
export const revalidate = 0;

// Query MongoDB directly from the server component.
// (Fetching our own /api route over HTTP was pointing at the OLD project URL
//  and was being cached, which is why the live site showed stale data.)
async function getSection(Model) {
  try {
    await connectToDB();
    const data = await Model.find({}).lean();
    // Convert Mongoose/ObjectId/Date values to plain serializable objects.
    return JSON.parse(JSON.stringify(data));
  } catch (error) {
    // Log the real reason (visible in Vercel → Deployment → Runtime Logs).
    console.error("getSection DB error:", error?.message || error);
    // Components have their own fallback data if this returns null.
    return null;
  }
}

export default async function HomePage() {
  const homeSectionData = await getSection(HomeModel);
  const aboutSectionData = await getSection(AboutModel);
  const experienceSectionData = await getSection(ExperienceModel);
  const educationSectionData = await getSection(EducationModel);
  const projectSectionData = await getSection(ProjectModel);

  return (
    <div>
      <ClientHomeView data={homeSectionData} />
      <ClientAboutView
        data={
          aboutSectionData && aboutSectionData.length ? aboutSectionData[0] : []
        }
      />
      <ClientExperienceAndEducationView
        educationData={educationSectionData}
        experienceData={experienceSectionData}
      />
      <ClientProjectView data={projectSectionData} />
      <ClientContactView />
    </div>
  );
}
