import { celebrityRecords, outfitRecords } from "../data/catalogue.js";
import { manufacturerRecords } from "../data/manufacturers.js";
import { prisma } from "../data/prisma.js";

const now = new Date();
const adminId = process.env.CATALOGUE_IMPORT_ADMIN_ID || "system-import";

async function main() {
  for (const celebrity of celebrityRecords) {
    await prisma.celebrity.upsert({
      where: { id: celebrity.id },
      update: {
        name: celebrity.name,
        industry: celebrity.industry,
        bio: celebrity.bio,
        profileImage: celebrity.profileImage,
        bannerImage: celebrity.bannerImage,
        styleTags: JSON.stringify(celebrity.styleTags),
        verificationStatus: "approved",
        sourceType: "internal_seed",
        licenseStatus: "public_reference_only",
        verifiedBy: adminId,
        verifiedAt: now,
        publishedAt: now,
        reviewNotes: "Imported from curated seed catalogue. Requires replacement with licensed source evidence before commercial launch.",
      },
      create: {
        id: celebrity.id,
        name: celebrity.name,
        industry: celebrity.industry,
        bio: celebrity.bio,
        profileImage: celebrity.profileImage,
        bannerImage: celebrity.bannerImage,
        styleTags: JSON.stringify(celebrity.styleTags),
        verificationStatus: "approved",
        sourceType: "internal_seed",
        licenseStatus: "public_reference_only",
        verifiedBy: adminId,
        verifiedAt: now,
        publishedAt: now,
        reviewNotes: "Imported from curated seed catalogue. Requires replacement with licensed source evidence before commercial launch.",
      },
    });
  }

  for (const manufacturer of manufacturerRecords) {
    await prisma.manufacturer.upsert({
      where: { id: manufacturer.id },
      update: {
        name: manufacturer.name,
        location: manufacturer.location,
        rating: manufacturer.rating,
        contactEmail: manufacturer.contactEmail,
        verified: manufacturer.verified,
        specialties: JSON.stringify(manufacturer.specialties),
        verificationStatus: "approved",
        sourceType: "internal_seed",
        licenseStatus: "partner_provided",
        verifiedBy: adminId,
        verifiedAt: now,
        publishedAt: now,
        reviewNotes: "Imported from curated manufacturer seed catalogue. Confirm legal/vendor evidence before commercial launch.",
      },
      create: {
        id: manufacturer.id,
        name: manufacturer.name,
        location: manufacturer.location,
        rating: manufacturer.rating,
        contactEmail: manufacturer.contactEmail,
        verified: manufacturer.verified,
        specialties: JSON.stringify(manufacturer.specialties),
        verificationStatus: "approved",
        sourceType: "internal_seed",
        licenseStatus: "partner_provided",
        verifiedBy: adminId,
        verifiedAt: now,
        publishedAt: now,
        reviewNotes: "Imported from curated manufacturer seed catalogue. Confirm legal/vendor evidence before commercial launch.",
      },
    });
  }

  for (const outfit of outfitRecords) {
    try {
      await prisma.outfit.upsert({
      where: { id: outfit.id },
      update: {
        celebrityId: outfit.celebrityId,
        movieName: outfit.movieName,
        occasion: outfit.occasion,
        category: outfit.category,
        colorPalette: outfit.colorPalette,
        price: outfit.price,
        imageUrl: outfit.imageUrl,
        description: outfit.description,
        year: outfit.year || null,
        characterName: outfit.characterName || null,
        verificationStatus: "approved",
        sourceType: "internal_seed",
        licenseStatus: "public_reference_only",
        verifiedBy: adminId,
        verifiedAt: now,
        publishedAt: now,
        reviewNotes: "Imported as celebrity-inspired replica styling. Requires source URL and licensed asset evidence before commercial launch.",
      },
      create: {
        id: outfit.id,
        celebrityId: outfit.celebrityId,
        movieName: outfit.movieName,
        occasion: outfit.occasion,
        category: outfit.category,
        colorPalette: outfit.colorPalette,
        price: outfit.price,
        imageUrl: outfit.imageUrl,
        description: outfit.description,
        year: outfit.year || null,
        characterName: outfit.characterName || null,
        verificationStatus: "approved",
        sourceType: "internal_seed",
        licenseStatus: "public_reference_only",
        verifiedBy: adminId,
        verifiedAt: now,
        publishedAt: now,
        reviewNotes: "Imported as celebrity-inspired replica styling. Requires source URL and licensed asset evidence before commercial launch.",
      },
      });
      await prisma.outfitManufacturer.deleteMany({ where: { outfitId: outfit.id } });
      for (const manufacturerId of outfit.manufacturerIds || []) {
        try {
          await prisma.outfitManufacturer.upsert({
            where: { outfitId_manufacturerId: { outfitId: outfit.id, manufacturerId } },
            update: {},
            create: { outfitId: outfit.id, manufacturerId },
          });
        } catch (err) {
          console.warn(`Skipped outfit-manufacturer link for outfit ${outfit.id} -> manufacturer ${manufacturerId}:`, err?.message || err);
        }
      }
    } catch (err) {
      console.warn(`Skipped outfit ${outfit.id} due to import error:`, err?.message || err);
    }
  }

  await prisma.verificationAuditLog.create({
    data: {
      entityType: "catalogue",
      entityId: "seed-import",
      action: "import_approved_seed_catalogue",
      adminId,
      after: JSON.stringify({
        celebrities: celebrityRecords.length,
        manufacturers: manufacturerRecords.length,
        outfits: outfitRecords.length,
      }),
    },
  });

  console.log(`Imported ${celebrityRecords.length} celebrities, ${manufacturerRecords.length} manufacturers, and ${outfitRecords.length} outfits.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
