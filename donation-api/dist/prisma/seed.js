"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    const rounds = Number(process.env.BCRYPT_ROUNDS ?? 12);
    const adminHash = await bcrypt_1.default.hash("Admin1234!", rounds);
    const userHash = await bcrypt_1.default.hash("User1234!!", rounds);
    await prisma.category.createMany({
        data: [
            { name: "Education", slug: "education" },
            { name: "Santé", slug: "sante" },
            { name: "Environnement", slug: "environnement" },
        ],
        skipDuplicates: true,
    });
    const categories = await prisma.category.findMany();
    const bySlug = (s) => categories.find((c) => c.slug === s);
    const edu = bySlug("education");
    const sante = bySlug("sante");
    if (!edu || !sante) {
        throw new Error("Categories missing after seed");
    }
    const admin = await prisma.user.upsert({
        where: { email: "admin@donation.app" },
        update: {},
        create: {
            email: "admin@donation.app",
            full_name: "Admin User",
            password_hash: adminHash,
            role: client_1.UserRole.admin,
            is_verified: true,
        },
    });
    const u1 = await prisma.user.upsert({
        where: { email: "alice@example.com" },
        update: {},
        create: {
            email: "alice@example.com",
            full_name: "Alice Dupont",
            password_hash: userHash,
            is_verified: true,
        },
    });
    const u2 = await prisma.user.upsert({
        where: { email: "bob@example.com" },
        update: {},
        create: {
            email: "bob@example.com",
            full_name: "Bob Martin",
            password_hash: userHash,
            is_verified: false,
        },
    });
    const deadline = new Date();
    deadline.setMonth(deadline.getMonth() + 6);
    const c1 = await prisma.campaign.findFirst({
        where: { creator_id: u1.id, title: "Scholarships for students" },
    });
    if (!c1) {
        await prisma.campaign.create({
            data: {
                creator_id: u1.id,
                category_id: edu.id,
                title: "Scholarships for students",
                description: "Help local students access university courses.",
                goal_amount: 10000,
                raised_amount: 1200,
                status: "active",
                is_verified: true,
                deadline,
            },
        });
    }
    const c2 = await prisma.campaign.findFirst({
        where: { creator_id: u2.id, title: "Mobile clinic" },
    });
    if (!c2) {
        await prisma.campaign.create({
            data: {
                creator_id: u2.id,
                category_id: sante.id,
                title: "Mobile clinic",
                description: "Fund a mobile health unit for rural areas.",
                goal_amount: 25000,
                raised_amount: 0,
                status: "active",
                is_verified: false,
                deadline,
            },
        });
    }
    // eslint-disable-next-line no-console
    console.log("Seed OK", { adminId: admin.id, users: [u1.id, u2.id] });
}
main()
    .then(() => prisma.$disconnect())
    .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
//# sourceMappingURL=seed.js.map