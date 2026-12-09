require("dotenv").config();
const mongoose = require("mongoose");
const connectToDB = require("../config/config.db");
const RoleModel = require("../model/roleModel");
const EmployeeModel = require("../model/employeeModel");
const TeamModel = require("../model/teamModel");

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || "Demo@1234";

const SEED_ROLES = [
  {
    title: "hr",
    responsibility: "Manage recruitment, onboarding, and people operations",
    description: "Human Resources and Talent Management",
  },
  {
    title: "jr dev",
    responsibility: "Build UI components, APIs, and assist with testing",
    description: "Junior Software Developer",
  },
  {
    title: "sr dev",
    responsibility: "Architect systems, review code, and mentor developers",
    description: "Senior Software Developer",
  },
  {
    title: "qa engineer",
    responsibility: "Design test plans, automate QA checks, and verify releases",
    description: "Quality Assurance Engineer",
  },
];

const DEMO_ACCOUNTS = [
  {
    name: "Ayesha Rahman",
    email: "ayesha.hr@peopleflow.com",
    age: 31,
    salary: 85000,
    isEmployed: true,
    roleTitle: "hr",
    address: "Gulshan-2, Dhaka",
  },
  {
    name: "Nadia Karim",
    email: "nadia.hr@peopleflow.com",
    age: 28,
    salary: 68000,
    isEmployed: true,
    roleTitle: "hr",
    address: "Banani, Dhaka",
  },
  {
    name: "Rafiq Hasan",
    email: "rafiq.sr@peopleflow.com",
    age: 33,
    salary: 125000,
    isEmployed: true,
    roleTitle: "sr dev",
    address: "Dhanmondi, Dhaka",
  },
  {
    name: "Samia Islam",
    email: "samia.sr@peopleflow.com",
    age: 30,
    salary: 118000,
    isEmployed: true,
    roleTitle: "sr dev",
    address: "Uttara Sector 7, Dhaka",
  },
  {
    name: "Tanvir Ahmed",
    email: "tanvir.sr@peopleflow.com",
    age: 32,
    salary: 120000,
    isEmployed: true,
    roleTitle: "sr dev",
    address: "Mirpur DOHS, Dhaka",
  },
  {
    name: "Farhan Chowdhury",
    email: "farhan.jr@peopleflow.com",
    age: 24,
    salary: 48000,
    isEmployed: true,
    roleTitle: "jr dev",
    address: "Bashundhara R/A, Dhaka",
  },
  {
    name: "Mehedi Hasan",
    email: "mehedi.jr@peopleflow.com",
    age: 25,
    salary: 52000,
    isEmployed: true,
    roleTitle: "jr dev",
    address: "Mohammadpur, Dhaka",
  },
  {
    name: "Nusrat Jahan",
    email: "nusrat.jr@peopleflow.com",
    age: 23,
    salary: 45000,
    isEmployed: true,
    roleTitle: "jr dev",
    address: "Badda, Dhaka",
  },
  {
    name: "Tariq Mahmud",
    email: "tariq.qa@peopleflow.com",
    age: 27,
    salary: 65000,
    isEmployed: true,
    roleTitle: "qa engineer",
    address: "Khilgaon, Dhaka",
  },
  {
    name: "Sadia Afrin",
    email: "sadia.qa@peopleflow.com",
    age: 26,
    salary: 62000,
    isEmployed: true,
    roleTitle: "qa engineer",
    address: "Baridhara, Dhaka",
  },
];

async function seedAll() {
  await connectToDB();

  try {
    // 1. Ensure 4 roles exist
    const existingRoles = await RoleModel.find({}).lean();
    const roleMap = new Map(
      existingRoles.map((r) => [String(r.title).trim().toLowerCase(), r]),
    );

    let createdRoles = 0;
    for (const roleDef of SEED_ROLES) {
      const key = roleDef.title.toLowerCase();
      if (!roleMap.has(key)) {
        const created = await RoleModel.create(roleDef);
        roleMap.set(key, created.toObject());
        createdRoles += 1;
      }
    }

    // 2. Ensure 10 demo employee accounts exist (using .create so password pre-save hook hashes)
    const demoEmployeesByEmail = new Map();
    let createdAccounts = 0;

    for (const account of DEMO_ACCOUNTS) {
      const existing = await EmployeeModel.findOne({ email: account.email })
        .select("_id name email role")
        .lean();

      if (existing) {
        demoEmployeesByEmail.set(account.email, existing);
        continue;
      }

      const roleDoc = roleMap.get(account.roleTitle.toLowerCase());
      const created = await EmployeeModel.create({
        name: account.name,
        email: account.email,
        password: DEMO_PASSWORD,
        age: account.age,
        salary: account.salary,
        isEmployed: account.isEmployed,
        role: roleDoc._id,
        address: account.address,
      });

      demoEmployeesByEmail.set(account.email, created.toObject());
      createdAccounts += 1;
    }

    // Include existing shuvo@gmail.com in Frontend team if present so existing demo login also has a team
    const existingJrDev = await EmployeeModel.findOne({
      email: "shuvo@gmail.com",
    })
      .select("_id")
      .lean();
    const existingHr = await EmployeeModel.findOne({
      email: "hr@gmail.com",
    })
      .select("_id")
      .lean();

    const hrCreatorId =
      existingHr?._id ||
      demoEmployeesByEmail.get("ayesha.hr@peopleflow.com")._id;

    // 3. Ensure 3 teams exist
    const SEED_TEAMS = [
      {
        name: "Frontend Developer Team",
        department: "Engineering",
        description:
          "Builds responsive React interfaces, employee portals, and real-time dashboards.",
        teamLead: demoEmployeesByEmail.get("samia.sr@peopleflow.com")._id,
        team: [
          demoEmployeesByEmail.get("samia.sr@peopleflow.com")._id,
          demoEmployeesByEmail.get("farhan.jr@peopleflow.com")._id,
          demoEmployeesByEmail.get("nusrat.jr@peopleflow.com")._id,
          ...(existingJrDev ? [existingJrDev._id] : []),
        ],
        status: "Active",
        createdBy: hrCreatorId,
      },
      {
        name: "Backend & Platform Team",
        department: "Engineering",
        description:
          "Maintains Express APIs, MongoDB schemas, Socket.IO messaging, and AI evaluation pipelines.",
        teamLead: demoEmployeesByEmail.get("rafiq.sr@peopleflow.com")._id,
        team: [
          demoEmployeesByEmail.get("rafiq.sr@peopleflow.com")._id,
          demoEmployeesByEmail.get("tanvir.sr@peopleflow.com")._id,
          demoEmployeesByEmail.get("mehedi.jr@peopleflow.com")._id,
        ],
        status: "Active",
        createdBy: hrCreatorId,
      },
      {
        name: "People & Quality Assurance Team",
        department: "HR & Quality",
        description:
          "Drives talent operations, employee onboarding, and end-to-end release quality assurance.",
        teamLead: demoEmployeesByEmail.get("ayesha.hr@peopleflow.com")._id,
        team: [
          demoEmployeesByEmail.get("ayesha.hr@peopleflow.com")._id,
          demoEmployeesByEmail.get("nadia.hr@peopleflow.com")._id,
          demoEmployeesByEmail.get("tariq.qa@peopleflow.com")._id,
          demoEmployeesByEmail.get("sadia.qa@peopleflow.com")._id,
        ],
        status: "Active",
        createdBy: hrCreatorId,
      },
    ];

    let upsertedTeams = 0;
    for (const teamData of SEED_TEAMS) {
      await TeamModel.findOneAndUpdate(
        { name: teamData.name },
        { $set: teamData },
        { upsert: true, returnDocument: "after", runValidators: true },
      );
      upsertedTeams += 1;
    }

    const [totalRoles, totalEmployees, totalTeams] = await Promise.all([
      RoleModel.countDocuments({}),
      EmployeeModel.countDocuments({}),
      TeamModel.countDocuments({}),
    ]);

    console.log(
      `Seed complete -> Roles created: ${createdRoles} (DB total: ${totalRoles}), Demo accounts created: ${createdAccounts} (DB total: ${totalEmployees}), Teams upserted: ${upsertedTeams} (DB total: ${totalTeams})`,
    );
    console.log(`Demo account password: ${DEMO_PASSWORD}`);
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seedAll().catch((err) => {
    console.error("Failed to seed database:", err);
    process.exit(1);
  });
}

module.exports = seedAll;
