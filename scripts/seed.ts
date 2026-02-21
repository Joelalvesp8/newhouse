import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import * as XLSX from "xlsx";
import * as path from "path";

const prisma = new PrismaClient();

const sectionNames: Record<string, string> = {
  "1_Imovel_e_Zoneamento": "Imóvel e Zoneamento",
  "2_Licencas": "Licenças",
  "3_Estrutura_Assistencial": "Estrutura Assistencial",
  "4_Apoio_Hospitalar": "Apoio Hospitalar",
  "5_Pessoas": "Pessoas",
  "6_Tecnologia": "Tecnologia",
  "7_Qualidade_e_Seguranca": "Qualidade e Segurança",
};

async function main() {
  console.log("Seeding database...");

  // Create master user
  const masterPassword = await bcrypt.hash("#Formul@1", 10);
  const masterUser = await prisma.user.upsert({
    where: { email: "diretoria.medica@grupohospitalcasa.com.br" },
    update: {},
    create: {
      email: "diretoria.medica@grupohospitalcasa.com.br",
      name: "Diretoria Médica",
      password: masterPassword,
      role: "MASTER",
    },
  });
  console.log("Master user created:", masterUser.email);

  // Create test user (required for testing)
  const testPassword = await bcrypt.hash("johndoe123", 10);
  const testUser = await prisma.user.upsert({
    where: { email: "john@doe.com" },
    update: {},
    create: {
      email: "john@doe.com",
      name: "Test Admin",
      password: testPassword,
      role: "MASTER",
    },
  });
  console.log("Test user created:", testUser.email);

  // Read Excel file
  const excelPath = path.join(__dirname, "Checklist_Abertura_Hospital_50_Leitos.xlsx");
  const workbook = XLSX.readFile(excelPath);
  
  console.log("Excel sheets found:", workbook.SheetNames);

  // Delete existing sections and tasks
  await prisma.comment.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.section.deleteMany();
  console.log("Cleared existing data");

  // Process each sheet
  for (let i = 0; i < workbook.SheetNames.length; i++) {
    const sheetName = workbook.SheetNames[i];
    const displayName = sectionNames[sheetName] || sheetName.replace(/_/g, " ").replace(/^\d+\s*/, "");
    
    const section = await prisma.section.create({
      data: {
        name: displayName,
        description: `Seção importada do checklist: ${sheetName}`,
        order: i + 1,
      },
    });
    console.log(`Created section: ${displayName}`);

    // Read sheet data
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet) as any[];

    // Create tasks from rows
    for (let j = 0; j < data.length; j++) {
      const row = data[j];
      const taskTitle = row["Critério"] || row[Object.keys(row)[0]];
      
      if (taskTitle && typeof taskTitle === "string" && taskTitle.trim()) {
        await prisma.task.create({
          data: {
            title: taskTitle.trim(),
            description: row["Observações"] || null,
            status: "PENDING",
            priority: "MEDIUM",
            order: j + 1,
            sectionId: section.id,
            level: 1,
            createdById: masterUser.id,
          },
        });
      }
    }
    console.log(`  Created ${data.length} tasks for ${displayName}`);
  }

  console.log("\nSeeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
