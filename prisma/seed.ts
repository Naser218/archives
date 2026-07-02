import { PrismaClient, RoleName, LeadStage, DocumentStatus, ContractStatus, TaskStatus, TaskPriority, CorrespondenceDirection, CorrespondenceStatus, CustomerStatus, InvoiceStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

async function main() {
  console.log("Seeding database...");

  await prisma.notification.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.note.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.meetingParticipant.deleteMany();
  await prisma.meeting.deleteMany();
  await prisma.task.deleteMany();
  await prisma.correspondence.deleteMany();
  await prisma.contractApproval.deleteMany();
  await prisma.documentApproval.deleteMany();
  await prisma.documentVersion.deleteMany();
  await prisma.document.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.contact.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();

  // ---------- Departments ----------
  const [salesDept, legalDept, archiveDept, supportDept, mgmtDept] = await Promise.all([
    prisma.department.create({ data: { name: "Sales" } }),
    prisma.department.create({ data: { name: "Legal" } }),
    prisma.department.create({ data: { name: "Archive" } }),
    prisma.department.create({ data: { name: "Customer Support" } }),
    prisma.department.create({ data: { name: "Management" } }),
  ]);

  // ---------- Users ----------
  const pwd = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.create({
    data: { name: "Omar Al-Sayed", email: "admin@nexuscrm.com", passwordHash: pwd, role: RoleName.SUPER_ADMIN, title: "System Administrator", departmentId: mgmtDept.id, avatarColor: "#2563EB" },
  });
  const gm = await prisma.user.create({
    data: { name: "Layla Hassan", email: "gm@nexuscrm.com", passwordHash: pwd, role: RoleName.GENERAL_MANAGER, title: "General Manager", departmentId: mgmtDept.id, avatarColor: "#0F172A" },
  });
  const salesManager = await prisma.user.create({
    data: { name: "Khalid Nasser", email: "sales.manager@nexuscrm.com", passwordHash: pwd, role: RoleName.SALES_MANAGER, title: "Sales Manager", departmentId: salesDept.id, avatarColor: "#22C55E" },
  });
  const sales1 = await prisma.user.create({
    data: { name: "Sara Ibrahim", email: "sara@nexuscrm.com", passwordHash: pwd, role: RoleName.SALES_EMPLOYEE, title: "Account Executive", departmentId: salesDept.id, avatarColor: "#06B6D4" },
  });
  const sales2 = await prisma.user.create({
    data: { name: "Yousef Adel", email: "yousef@nexuscrm.com", passwordHash: pwd, role: RoleName.SALES_EMPLOYEE, title: "Account Executive", departmentId: salesDept.id, avatarColor: "#F59E0B" },
  });
  const legal = await prisma.user.create({
    data: { name: "Nadia Fathi", email: "legal@nexuscrm.com", passwordHash: pwd, role: RoleName.LEGAL, title: "Legal Counsel", departmentId: legalDept.id, avatarColor: "#EF4444" },
  });
  await prisma.user.create({
    data: { name: "Mona Zaki", email: "archive@nexuscrm.com", passwordHash: pwd, role: RoleName.ARCHIVE_OFFICER, title: "Archive Officer", departmentId: archiveDept.id, avatarColor: "#64748B" },
  });
  await prisma.user.create({
    data: { name: "Tarek Younis", email: "viewer@nexuscrm.com", passwordHash: pwd, role: RoleName.VIEWER, title: "Auditor", departmentId: mgmtDept.id, avatarColor: "#94A3B8" },
  });

  const salesFolks = [salesManager, sales1, sales2];

  // ---------- Customers ----------
  const customerSeed = [
    { name: "Al-Rayan Holding Group", industry: "Conglomerate", status: CustomerStatus.ACTIVE, mgr: sales1 },
    { name: "Falcon Logistics LLC", industry: "Logistics", status: CustomerStatus.ACTIVE, mgr: sales2 },
    { name: "Bluewave Telecom", industry: "Telecommunications", status: CustomerStatus.ACTIVE, mgr: sales1 },
    { name: "Desert Rose Retail", industry: "Retail", status: CustomerStatus.PROSPECT, mgr: sales2 },
    { name: "Horizon Energy Co.", industry: "Energy", status: CustomerStatus.ACTIVE, mgr: salesManager },
    { name: "Pinnacle Construction", industry: "Construction", status: CustomerStatus.PROSPECT, mgr: sales1 },
    { name: "Silverline Bank", industry: "Finance", status: CustomerStatus.ACTIVE, mgr: sales2 },
    { name: "Green Valley Agritech", industry: "Agriculture", status: CustomerStatus.INACTIVE, mgr: sales1 },
    { name: "Nova Health Systems", industry: "Healthcare", status: CustomerStatus.ACTIVE, mgr: salesManager },
    { name: "Orbit Media Group", industry: "Media", status: CustomerStatus.PROSPECT, mgr: sales2 },
  ];

  const customers = [];
  let customerIdx = 1000;
  for (const c of customerSeed) {
    customerIdx += 1;
    const customer = await prisma.customer.create({
      data: {
        code: `CUST-${customerIdx}`,
        name: c.name,
        type: "Company",
        industry: c.industry,
        email: `contact@${c.name.toLowerCase().replace(/[^a-z]+/g, "")}.com`,
        phone: `+971 4 ${Math.floor(1000000 + Math.random() * 8999999)}`,
        address: "Business Bay, Dubai, UAE",
        website: `https://www.${c.name.toLowerCase().replace(/[^a-z]+/g, "")}.com`,
        status: c.status,
        accountManagerId: c.mgr.id,
      },
    });
    customers.push({ ...customer, mgr: c.mgr });

    await prisma.contact.createMany({
      data: [
        { customerId: customer.id, name: `${c.name.split(" ")[0]} Contact 1`, position: "Procurement Manager", phone: "+971 50 1234567", email: `p1@${customer.email!.split("@")[1]}`, isPrimary: true },
        { customerId: customer.id, name: `${c.name.split(" ")[0]} Contact 2`, position: "Finance Director", phone: "+971 50 7654321", email: `p2@${customer.email!.split("@")[1]}`, isPrimary: false },
      ],
    });

    await prisma.activity.create({
      data: { customerId: customer.id, type: "CREATED", title: "Customer record created", actorId: c.mgr.id, createdAt: daysFromNow(-40) },
    });
  }

  // ---------- Leads / Sales Pipeline ----------
  const stages = [LeadStage.LEAD, LeadStage.QUALIFIED, LeadStage.OPPORTUNITY, LeadStage.PROPOSAL, LeadStage.NEGOTIATION, LeadStage.WON, LeadStage.LOST];
  const leadTitles = [
    "Enterprise Software License", "Annual Support Contract", "Cloud Migration Project", "Fleet Management Deal",
    "Digital Transformation Consulting", "Data Center Expansion", "Managed Security Services", "ERP Implementation",
    "Marketing Automation Suite", "Custom Integration Project", "Hardware Refresh Program", "Compliance Audit Package",
  ];
  for (let i = 0; i < 18; i++) {
    const customer = customers[i % customers.length];
    const stage = stages[i % stages.length];
    await prisma.lead.create({
      data: {
        title: leadTitles[i % leadTitles.length] + ` #${i + 1}`,
        source: ["Website", "Referral", "Cold Call", "Event", "Partner"][i % 5],
        value: Math.floor(20000 + Math.random() * 480000),
        stage,
        customerId: customer.id,
        ownerId: customer.mgr.id,
        expectedCloseDate: daysFromNow(10 + i * 3),
        notes: "Auto-generated seed opportunity for pipeline demonstration.",
      },
    });
  }

  // ---------- Documents ----------
  const docCategories = ["Contract", "Invoice", "ID Verification", "Proposal", "Compliance", "Correspondence"];
  const docStatuses = [DocumentStatus.DRAFT, DocumentStatus.PENDING_APPROVAL, DocumentStatus.APPROVED, DocumentStatus.ARCHIVED];
  for (let i = 0; i < 14; i++) {
    const customer = customers[i % customers.length];
    const doc = await prisma.document.create({
      data: {
        number: `DOC-${2000 + i}`,
        title: `${docCategories[i % docCategories.length]} - ${customer.name}`,
        category: docCategories[i % docCategories.length],
        departmentId: [salesDept, legalDept, archiveDept][i % 3].id,
        ownerId: customer.mgr.id,
        customerId: customer.id,
        status: docStatuses[i % docStatuses.length],
        tags: "seed,demo",
        filePath: `/uploads/placeholder-${i}.pdf`,
        mimeType: "application/pdf",
        size: 240000 + i * 1200,
        ocrStatus: "DONE",
        ocrText: `Extracted text preview for document DOC-${2000 + i} relating to ${customer.name}.`,
        currentVersion: 1,
      },
    });
    await prisma.documentVersion.create({
      data: { documentId: doc.id, version: 1, filePath: doc.filePath, note: "Initial upload", uploadedById: customer.mgr.id },
    });
    await prisma.activity.create({
      data: { customerId: customer.id, type: "DOCUMENT", title: `Document uploaded: ${doc.title}`, actorId: customer.mgr.id, createdAt: daysFromNow(-10 - i) },
    });
  }

  // ---------- Contracts ----------
  const contractStatuses = [ContractStatus.DRAFT, ContractStatus.LEGAL_REVIEW, ContractStatus.MANAGEMENT_APPROVAL, ContractStatus.SIGNATURE, ContractStatus.ACTIVE, ContractStatus.RENEWAL_REMINDER, ContractStatus.EXPIRED];
  for (let i = 0; i < 10; i++) {
    const customer = customers[i % customers.length];
    const status = contractStatuses[i % contractStatuses.length];
    const start = daysFromNow(-60 + i * 5);
    const end = status === ContractStatus.RENEWAL_REMINDER ? daysFromNow(20) : daysFromNow(300 - i * 10);
    const contract = await prisma.contract.create({
      data: {
        number: `CTR-${3000 + i}`,
        title: `${customer.name} Master Service Agreement`,
        customerId: customer.id,
        ownerId: customer.mgr.id,
        value: Math.floor(50000 + Math.random() * 950000),
        currency: "USD",
        startDate: start,
        endDate: end,
        status,
        terms: "Standard master service agreement terms and conditions apply. Net 30 payment terms.",
        signatureDataUrl: status === ContractStatus.ACTIVE || status === ContractStatus.RENEWAL_REMINDER ? "signed" : null,
        signedByName: status === ContractStatus.ACTIVE || status === ContractStatus.RENEWAL_REMINDER ? customer.name + " Representative" : null,
        signedAt: status === ContractStatus.ACTIVE || status === ContractStatus.RENEWAL_REMINDER ? start : null,
      },
    });
    if (status !== ContractStatus.DRAFT) {
      await prisma.contractApproval.create({ data: { contractId: contract.id, step: "LEGAL_REVIEW", approverId: legal.id, status: "APPROVED", comment: "Reviewed, no issues.", createdAt: daysFromNow(-55 + i) } });
    }
    if (([ContractStatus.SIGNATURE, ContractStatus.ACTIVE, ContractStatus.RENEWAL_REMINDER, ContractStatus.EXPIRED] as ContractStatus[]).includes(status)) {
      await prisma.contractApproval.create({ data: { contractId: contract.id, step: "MANAGEMENT_APPROVAL", approverId: gm.id, status: "APPROVED", comment: "Approved for signature.", createdAt: daysFromNow(-50 + i) } });
    }
    await prisma.activity.create({
      data: { customerId: customer.id, type: "CONTRACT", title: `Contract ${contract.number} - status ${status}`, actorId: customer.mgr.id, createdAt: daysFromNow(-50 + i * 2) },
    });
  }

  // ---------- Correspondence ----------
  for (let i = 0; i < 10; i++) {
    const customer = customers[i % customers.length];
    const direction = i % 2 === 0 ? CorrespondenceDirection.INCOMING : CorrespondenceDirection.OUTGOING;
    const statuses = [CorrespondenceStatus.NEW, CorrespondenceStatus.ASSIGNED, CorrespondenceStatus.REVIEW, CorrespondenceStatus.ACTION, CorrespondenceStatus.CLOSED, CorrespondenceStatus.ARCHIVED];
    await prisma.correspondence.create({
      data: {
        number: `COR-${4000 + i}`,
        direction,
        subject: direction === CorrespondenceDirection.INCOMING ? `Inquiry regarding service scope - ${customer.name}` : `Follow-up letter to ${customer.name}`,
        fromParty: direction === CorrespondenceDirection.INCOMING ? customer.name : "Nexus CRM Inc.",
        toParty: direction === CorrespondenceDirection.INCOMING ? "Nexus CRM Inc." : customer.name,
        departmentId: [salesDept, legalDept, supportDept][i % 3].id,
        assignedToId: salesFolks[i % salesFolks.length].id,
        customerId: customer.id,
        status: statuses[i % statuses.length],
        body: "This correspondence record was generated for demonstration purposes.",
        createdAt: daysFromNow(-20 + i),
      },
    });
  }

  // ---------- Tasks ----------
  const taskTitles = ["Prepare proposal deck", "Follow up on contract signature", "Schedule kickoff meeting", "Send onboarding documents", "Review renewal terms", "Collect missing ID documents", "Confirm payment receipt", "Update CRM records", "Prepare quarterly report", "Coordinate legal review"];
  for (let i = 0; i < 16; i++) {
    const customer = customers[i % customers.length];
    const assignee = salesFolks[i % salesFolks.length];
    const statuses = [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED, TaskStatus.EVALUATION];
    const status = statuses[i % statuses.length];
    await prisma.task.create({
      data: {
        title: taskTitles[i % taskTitles.length],
        description: "Auto-generated demo task.",
        assignedToId: assignee.id,
        createdById: salesManager.id,
        customerId: customer.id,
        dueDate: daysFromNow(i - 5),
        priority: [TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH, TaskPriority.URGENT][i % 4],
        status,
        evaluation: status === TaskStatus.EVALUATION ? 4 : null,
      },
    });
  }

  // ---------- Meetings ----------
  for (let i = 0; i < 8; i++) {
    const customer = customers[i % customers.length];
    const organizer = salesFolks[i % salesFolks.length];
    const start = daysFromNow(i - 2);
    start.setHours(9 + i, 0, 0, 0);
    const end = new Date(start);
    end.setHours(start.getHours() + 1);
    const meeting = await prisma.meeting.create({
      data: {
        title: `${["Discovery Call", "Contract Discussion", "Quarterly Review", "Onboarding Session"][i % 4]} - ${customer.name}`,
        customerId: customer.id,
        organizerId: organizer.id,
        location: i % 2 === 0 ? "Google Meet" : "HQ - Meeting Room 3",
        startTime: start,
        endTime: end,
        notes: "Auto-generated demo meeting.",
        status: start < new Date() ? "DONE" : "SCHEDULED",
      },
    });
    await prisma.meetingParticipant.create({ data: { meetingId: meeting.id, userId: organizer.id } });
    await prisma.meetingParticipant.create({ data: { meetingId: meeting.id, userId: gm.id } });
    await prisma.activity.create({
      data: { customerId: customer.id, type: "MEETING", title: `Meeting: ${meeting.title}`, actorId: organizer.id, createdAt: start },
    });
  }

  // ---------- Notes ----------
  for (const customer of customers.slice(0, 6)) {
    await prisma.note.create({
      data: { customerId: customer.id, authorId: customer.mgr.id, body: "Client prefers email communication. Decision maker is the Procurement Manager." },
    });
  }

  // ---------- Invoices ----------
  for (let i = 0; i < 12; i++) {
    const customer = customers[i % customers.length];
    const statuses = [InvoiceStatus.PAID, InvoiceStatus.UNPAID, InvoiceStatus.OVERDUE];
    await prisma.invoice.create({
      data: {
        number: `INV-${5000 + i}`,
        customerId: customer.id,
        amount: Math.floor(5000 + Math.random() * 45000),
        currency: "USD",
        status: statuses[i % statuses.length],
        issueDate: daysFromNow(-30 + i),
        dueDate: daysFromNow(i),
      },
    });
  }

  // ---------- Notifications ----------
  const notifTargets = [admin, gm, salesManager, sales1, sales2, legal];
  const notifTemplates: { type: string; title: string }[] = [
    { type: "CONTRACT_EXPIRING", title: "Contract CTR-3005 expires in 20 days" },
    { type: "TASK_OVERDUE", title: "Task 'Send onboarding documents' is overdue" },
    { type: "MEETING_TODAY", title: "Meeting with Bluewave Telecom today at 2:00 PM" },
    { type: "DOCUMENT_APPROVED", title: "Document DOC-2003 has been approved" },
    { type: "LEAD_ASSIGNED", title: "New lead assigned: Cloud Migration Project #3" },
  ];
  for (const user of notifTargets) {
    for (const n of notifTemplates) {
      await prisma.notification.create({
        data: { userId: user.id, type: n.type, title: n.title, message: "Auto-generated notification.", read: Math.random() > 0.6, createdAt: daysFromNow(-Math.floor(Math.random() * 5)) },
      });
    }
  }

  console.log("Seed complete.");
  console.log("Login with: admin@nexuscrm.com / password123 (or sales.manager@, sara@, legal@, archive@, viewer@, gm@)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
