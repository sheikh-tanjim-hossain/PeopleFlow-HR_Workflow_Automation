require("dotenv").config();
const mongoose = require("mongoose");
const connectToDB = require("../config/config.db");
const RoleModel = require("../model/roleModel");
const EmployeeModel = require("../model/employeeModel");
const JobModel = require("../model/jobModel");

/**
 * Builds 10 realistic job openings covering every role in the database
 * and every schema use case (employment types, work modes, experience levels,
 * salary range variations, multi-vacancy counts, and optional benefits).
 */
function buildSeedJobs({ hrRoleId, jrDevRoleId, srDevRoleId, postedById }) {
  return [
    {
      title: "Senior Full-Stack Engineer (MERN)",
      role: srDevRoleId,
      department: "Product Engineering",
      employmentType: "Full-time",
      workMode: "Hybrid",
      location: "Dhaka, Bangladesh",
      experienceLevel: "Senior",
      vacancies: 2,
      salaryRange: { min: 95000, max: 140000, currency: "BDT" },
      applicationDeadline: new Date("2027-06-30T23:59:59.000Z"),
      description:
        "Lead end-to-end feature development across PeopleFlow's core workforce automation platform using React, Node.js, Express, Socket.IO, and MongoDB.",
      responsibilities: [
        "Architect and implement scalable REST and WebSocket services in Node.js and Express",
        "Build responsive, accessible React 19 interfaces with Tailwind CSS",
        "Conduct code reviews and mentor junior developers across engineering squads",
        "Optimize MongoDB schemas, indexes, and aggregation pipelines",
      ],
      requirements: [
        "4+ years of production full-stack JavaScript experience with React and Node.js",
        "Strong command of MongoDB, Mongoose data modeling, and query optimization",
        "Experience building real-time features with Socket.IO or WebSockets",
        "Solid understanding of authentication, JWT security, and REST API best practices",
      ],
      benefits: [
        "Comprehensive health and dental insurance",
        "Hybrid work flexibility (3 days on-site, 2 days remote)",
        "Annual learning and certification stipend",
      ],
      status: "Open",
      postedBy: postedById,
    },
    {
      title: "Lead Backend & AI Integration Architect",
      role: srDevRoleId,
      department: "Platform & AI",
      employmentType: "Full-time",
      workMode: "Remote",
      location: "Remote (Global / Bangladesh)",
      experienceLevel: "Lead",
      vacancies: 1,
      salaryRange: { min: 2200, max: 3200, currency: "USD" },
      applicationDeadline: new Date("2027-07-15T23:59:59.000Z"),
      description:
        "Drive backend architecture, document parsing pipelines, and LLM-powered recruitment intelligence across our HR automation suite.",
      responsibilities: [
        "Design resilient microservice and API boundaries for HR and recruitment workflows",
        "Integrate Google Gemini structured-output workflows for automated resume evaluation",
        "Establish rate limiting, prompt-injection defenses, and observability standards",
        "Partner with product leadership on technical roadmap and system scalability",
      ],
      requirements: [
        "6+ years of backend engineering experience in Node.js and distributed systems",
        "Hands-on experience integrating LLM APIs with structured schemas and guardrails",
        "Deep expertise in API security, file processing pipelines, and MongoDB performance",
        "Proven track record leading engineering teams in remote environments",
      ],
      benefits: [
        "100% remote work setup allowance",
        "USD-denominated compensation package",
        "Paid annual company retreat and 25 days paid time off",
      ],
      status: "Open",
      postedBy: postedById,
    },
    {
      title: "Senior Frontend React Engineer",
      role: srDevRoleId,
      department: "Frontend Engineering",
      employmentType: "Contract",
      workMode: "Remote",
      location: "Dhaka / Remote",
      experienceLevel: "Senior",
      vacancies: 1,
      salaryRange: { min: 85000, max: 115000, currency: "BDT" },
      applicationDeadline: new Date("2027-05-31T23:59:59.000Z"),
      description:
        "Join a 6-month high-impact contract modernizing HR dashboards, interactive analytics views, and mobile-first employee portals.",
      responsibilities: [
        "Craft responsive UI components and data-driven dashboards with React Router v7 and Tailwind CSS",
        "Standardize form validation patterns using React Hook Form",
        "Eliminate layout shifts and improve Core Web Vitals across mobile and tablet viewports",
      ],
      requirements: [
        "4+ years specializing in modern React, hooks, and component architecture",
        "Strong proficiency in Tailwind CSS and responsive mobile/tablet design",
        "Experience with React Router loaders, actions, and optimistic UI patterns",
      ],
      benefits: [
        "Flexible contract hours",
        "Option to convert to full-time upon contract completion",
      ],
      status: "Open",
      postedBy: postedById,
    },
    {
      title: "Junior Frontend Web Developer",
      role: jrDevRoleId,
      department: "Frontend Engineering",
      employmentType: "Full-time",
      workMode: "On-site",
      location: "Gulshan, Dhaka",
      experienceLevel: "Entry-level",
      vacancies: 3,
      salaryRange: { min: 35000, max: 50000, currency: "BDT" },
      applicationDeadline: new Date("2027-06-15T23:59:59.000Z"),
      description:
        "Kickstart your engineering career building intuitive employee self-service portals, profile views, and real-time chat interfaces alongside senior mentors.",
      responsibilities: [
        "Implement clean, responsive React components from design specifications",
        "Connect frontend forms and loaders to REST API endpoints using Axios",
        "Write maintainable code and participate in daily agile standups and peer reviews",
      ],
      requirements: [
        "1+ year of project or internship experience with JavaScript (ES6+) and React",
        "Familiarity with HTML5, modern CSS / Tailwind CSS, and Git workflows",
        "Eagerness to learn state management, accessibility, and frontend best practices",
      ],
      benefits: [
        "Dedicated senior engineering mentorship",
        "Catered lunch and snacks at our Gulshan office",
        "Bi-annual performance and salary review",
      ],
      status: "Open",
      postedBy: postedById,
    },
    {
      title: "Junior Node.js API Developer",
      role: jrDevRoleId,
      department: "Backend Engineering",
      employmentType: "Full-time",
      workMode: "Hybrid",
      location: "Banani, Dhaka",
      experienceLevel: "Mid-level",
      vacancies: 2,
      salaryRange: { min: 45000, max: 65000, currency: "BDT" },
      applicationDeadline: new Date("2027-06-20T23:59:59.000Z"),
      description:
        "Contribute to PeopleFlow's Express and MongoDB backend services powering employee onboarding, role management, and secure file uploads.",
      responsibilities: [
        "Develop and maintain RESTful endpoints using Express 5 and Mongoose",
        "Implement input validation, Multer file upload handlers, and error responses",
        "Assist in maintaining WebSocket event handlers and automated API smoke tests",
      ],
      requirements: [
        "1-2 years of backend development experience with Node.js and Express",
        "Working knowledge of MongoDB schemas, CRUD operations, and aggregations",
        "Understanding of HTTP status codes, cookies, JWT authentication, and CORS",
      ],
      benefits: [
        "Hybrid work schedule",
        "Health insurance coverage",
        "Festival bonuses (2x per year)",
      ],
      status: "Open",
      postedBy: postedById,
    },
    {
      title: "Software Engineering Intern (Full-Stack)",
      role: jrDevRoleId,
      department: "Product Engineering",
      employmentType: "Internship",
      workMode: "On-site",
      location: "Dhaka, Bangladesh",
      experienceLevel: "Entry-level",
      vacancies: 4,
      salaryRange: { min: 15000, max: 22000, currency: "BDT" },
      applicationDeadline: new Date("2027-05-20T23:59:59.000Z"),
      description:
        "A 3-month paid engineering internship designed for final-year CS students or recent graduates eager to gain real-world MERN stack experience.",
      responsibilities: [
        "Pair with full-stack engineers to ship bug fixes and UI enhancements",
        "Assist with QA testing, API documentation, and seed data tooling",
        "Present a capstone feature improvement at the end of the internship",
      ],
      requirements: [
        "Strong fundamentals in JavaScript, data structures, and web development",
        "Academic or personal portfolio projects using React or Node.js",
        "Clear communication skills and collaborative mindset",
      ],
      benefits: [
        "Monthly paid stipend and certificate of completion",
        "Fast-track consideration for full-time Junior Developer roles",
      ],
      status: "Open",
      postedBy: postedById,
    },
    {
      title: "Junior QA & Automation Developer",
      role: jrDevRoleId,
      department: "Quality Assurance",
      employmentType: "Part-time",
      workMode: "Remote",
      location: "Remote (Bangladesh)",
      experienceLevel: "Entry-level",
      vacancies: 2,
      salaryRange: { min: null, max: 30000, currency: "BDT" },
      applicationDeadline: new Date("2027-07-01T23:59:59.000Z"),
      description:
        "Ensure product reliability across HR workflows, real-time messaging, and PDF CV evaluation pipelines through systematic testing.",
      responsibilities: [
        "Execute regression test suites across desktop, tablet, and mobile viewports",
        "Write automated API verification scripts for authentication, file uploads, and role guards",
        "Document reproducible bug reports and verify fixes prior to release",
      ],
      requirements: [
        " familiarity with JavaScript/Node.js testing tools and browser DevTools",
        "Strong attention to detail for edge cases, form validation, and security checks",
        "Ability to commit 20-25 hours per week remotely",
      ],
      benefits: [],
      status: "Open",
      postedBy: postedById,
    },
    {
      title: "HR Operations & People Partner",
      role: hrRoleId,
      department: "Human Resources",
      employmentType: "Full-time",
      workMode: "On-site",
      location: "Gulshan, Dhaka",
      experienceLevel: "Mid-level",
      vacancies: 1,
      salaryRange: { min: 55000, max: 75000, currency: "BDT" },
      applicationDeadline: new Date("2027-06-25T23:59:59.000Z"),
      description:
        "Manage daily people operations, employee onboarding, role structures, and performance lifecycles using the PeopleFlow HR platform.",
      responsibilities: [
        "Coordinate end-to-end employee onboarding, profile management, and role assignments",
        "Maintain accurate compensation records, employment statuses, and policy documentation",
        "Serve as a trusted point of contact for employee inquiries and workplace support",
      ],
      requirements: [
        "2-4 years of experience in HR Operations, People Partnering, or HRIS administration",
        "Strong interpersonal communication, discretion with confidential employee data, and empathy",
        "Comfort working with modern HR software platforms and digital workflows",
      ],
      benefits: [
        "Medical and hospitalization coverage",
        "2 annual festival bonuses and performance incentives",
        "Professional HR certification sponsorship",
      ],
      status: "Open",
      postedBy: postedById,
    },
    {
      title: "Technical Talent Acquisition Specialist",
      role: hrRoleId,
      department: "Talent Acquisition",
      employmentType: "Full-time",
      workMode: "Hybrid",
      location: "Dhaka, Bangladesh",
      experienceLevel: "Mid-level",
      vacancies: 2,
      salaryRange: { min: 50000, max: null, currency: "BDT" },
      applicationDeadline: new Date("2027-07-10T23:59:59.000Z"),
      description:
        "Own full-cycle technical recruiting for engineering and product teams, leveraging AI-assisted CV screening and structured interview pipelines.",
      responsibilities: [
        "Publish clear, compelling job vacancies and partner with hiring managers on role requirements",
        "Review AI-scored candidate CVs, conduct initial screening interviews, and coordinate technical panels",
        "Deliver an exceptional, transparent candidate experience from application to offer",
      ],
      requirements: [
        "2+ years of technical recruiting experience hiring software engineers",
        "Understanding of modern software roles (Frontend, Backend, DevOps, QA)",
        "Excellent written and verbal communication skills",
      ],
      benefits: [
        "Hybrid work model",
        "Quarterly hiring milestone bonuses",
        "Health insurance and mobile allowance",
      ],
      status: "Open",
      postedBy: postedById,
    },
    {
      title: "Head of People & Culture",
      role: hrRoleId,
      department: "Human Resources",
      employmentType: "Full-time",
      workMode: "Hybrid",
      location: "Dhaka, Bangladesh",
      experienceLevel: "Lead",
      vacancies: 1,
      salaryRange: { min: null, max: null, currency: "BDT" },
      applicationDeadline: new Date("2027-08-01T23:59:59.000Z"),
      description:
        "Shape organizational strategy, talent growth, compensation frameworks, and an inclusive high-performance culture as PeopleFlow scales.",
      responsibilities: [
        "Lead the HR & Talent Acquisition team and align people strategy with company goals",
        "Design career ladders, role competencies, and fair compensation benchmarks",
        "Coach department leads on leadership development, retention, and team health",
      ],
      requirements: [
        "6+ years of progressive HR leadership experience, ideally within technology companies",
        "Proven expertise in organizational design, Bangladesh labor law compliance, and talent strategy",
        "Track record of building transparent, employee-centric workplace cultures",
      ],
      benefits: [
        "Executive compensation package (negotiable based on experience)",
        "Comprehensive family health insurance",
        "Leadership retreat and annual wellness allowance",
      ],
      status: "Open",
      postedBy: postedById,
    },
  ];
}

async function ensureRole(rolesByTitle, title, responsibility, description) {
  const key = title.toLowerCase();
  if (rolesByTitle.has(key)) {
    return rolesByTitle.get(key)._id;
  }
  const created = await RoleModel.create({
    title,
    responsibility,
    description,
  });
  rolesByTitle.set(key, created);
  return created._id;
}

async function seedJobs() {
  await connectToDB();

  if (mongoose.connection.readyState !== 1) {
    await new Promise((resolve, reject) => {
      mongoose.connection.once("open", resolve);
      mongoose.connection.once("error", reject);
    });
  }

  try {
    const existingRoles = await RoleModel.find({}).lean();
    const rolesByTitle = new Map(
      existingRoles.map((r) => [String(r.title).trim().toLowerCase(), r]),
    );

    const hrRoleId = await ensureRole(
      rolesByTitle,
      "hr",
      "Manage recruitment, onboarding, and people operations",
      "Human Resources team member",
    );
    const jrDevRoleId = await ensureRole(
      rolesByTitle,
      "jr dev",
      "Write and test application code",
      "Junior Software Developer",
    );
    const srDevRoleId = await ensureRole(
      rolesByTitle,
      "sr dev",
      "Architect systems, write production code, and mentor developers",
      "Senior Software Developer",
    );

    // Find an HR employee for postedBy (fallback to any employee or generated ObjectId if empty DB)
    let poster = await EmployeeModel.findOne({ role: hrRoleId })
      .select("_id")
      .lean();
    if (!poster) {
      poster = await EmployeeModel.findOne({}).select("_id").lean();
    }
    const postedById = poster ? poster._id : new mongoose.Types.ObjectId();

    const seedPayloads = buildSeedJobs({
      hrRoleId,
      jrDevRoleId,
      srDevRoleId,
      postedById,
    });

    let upsertedCount = 0;
    for (const jobData of seedPayloads) {
      await JobModel.findOneAndUpdate(
        { title: jobData.title },
        { $set: jobData },
        { upsert: true, returnDocument: "after", runValidators: true },
      );
      upsertedCount += 1;
    }

    const totalOpenJobs = await JobModel.countDocuments({ status: "Open" });
    console.log(
      `Successfully seeded ${upsertedCount} job openings. Total open vacancies in DB: ${totalOpenJobs}.`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seedJobs().catch((err) => {
    console.error("Failed to seed job openings:", err);
    process.exit(1);
  });
}

module.exports = seedJobs;
