import { prisma, shouldUseDatabaseCatalogue, warnDatabaseFallback } from "./prisma.js";

export type VerificationStatus = "draft" | "source_checked" | "image_rights_checked" | "manufacturer_verified" | "approved" | "rejected";
export type SourceType = "official" | "press" | "public_reference" | "internal_seed" | "internal";
export type LicenseStatus = "owned" | "licensed" | "partner_provided" | "public_reference_only" | "unknown";

type VerificationInput = {
  verificationStatus?: VerificationStatus;
  sourceUrl?: string;
  sourceType?: SourceType;
  licenseStatus?: LicenseStatus;
  verifiedBy?: string;
  verifiedAt?: string | Date;
  reviewNotes?: string;
};

const parseList = (value: string | null | undefined) => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const stringifyList = (value: unknown) => JSON.stringify(Array.isArray(value) ? value : []);

const verificationData = (input: VerificationInput = {}) => {
  const status = input.verificationStatus;
  return {
    verificationStatus: status,
    sourceUrl: input.sourceUrl,
    sourceType: input.sourceType,
    licenseStatus: input.licenseStatus,
    verifiedBy: input.verifiedBy,
    verifiedAt: input.verifiedAt ? new Date(input.verifiedAt) : undefined,
    reviewNotes: input.reviewNotes,
    publishedAt: status === "approved" ? new Date() : undefined,
  };
};

function approvedWhere(includeUnapproved?: boolean) {
  return includeUnapproved ? {} : { verificationStatus: "approved" };
}

export async function withDatabaseCatalogue<T>(operation: () => Promise<T>): Promise<T | null> {
  if (!shouldUseDatabaseCatalogue()) return null;
  try {
    return await operation();
  } catch (error) {
    warnDatabaseFallback(error);
    return null;
  }
}

export async function findCelebritiesFromDatabase(params: { industry?: string; search?: string; includeUnapproved?: boolean }) {
  return withDatabaseCatalogue(async () => {
    const rows = await prisma.celebrity.findMany({
      where: {
        ...approvedWhere(params.includeUnapproved),
        ...(params.industry ? { industry: { equals: params.industry } } : {}),
      },
      orderBy: { name: "asc" },
    });
    const search = params.search?.toLowerCase();
    return rows
      .map((row) => ({ ...row, styleTags: parseList(row.styleTags) }))
      .filter((row) => {
        if (!search) return true;
        return row.name.toLowerCase().includes(search) ||
          row.bio.toLowerCase().includes(search) ||
          row.styleTags.some((tag) => String(tag).toLowerCase().includes(search));
      });
  });
}

export async function findCelebrityFromDatabase(id: string, includeUnapproved = false) {
  return withDatabaseCatalogue(async () => {
    const row = await prisma.celebrity.findFirst({ where: { id, ...approvedWhere(includeUnapproved) } });
    return row ? { ...row, styleTags: parseList(row.styleTags) } : null;
  });
}

export async function createCelebrityInDatabase(body: any) {
  return withDatabaseCatalogue(async () => {
    const row = await prisma.celebrity.create({
      data: {
        id: body.id,
        name: body.name,
        industry: body.industry,
        bio: body.bio || "",
        profileImage: body.profileImage || "",
        bannerImage: body.bannerImage || body.profileImage || "",
        styleTags: stringifyList(body.styleTags),
        ...verificationData(body),
      },
    });
    return { ...row, styleTags: parseList(row.styleTags) };
  });
}

export async function updateCelebrityInDatabase(id: string, body: any) {
  return withDatabaseCatalogue(async () => {
    const row = await prisma.celebrity.update({
      where: { id },
      data: {
        name: body.name,
        industry: body.industry,
        bio: body.bio,
        profileImage: body.profileImage,
        bannerImage: body.bannerImage,
        styleTags: body.styleTags ? stringifyList(body.styleTags) : undefined,
        ...verificationData(body),
      },
    });
    return { ...row, styleTags: parseList(row.styleTags) };
  });
}

export async function deleteCelebrityFromDatabase(id: string) {
  return withDatabaseCatalogue(async () => {
    await prisma.celebrity.delete({ where: { id } });
    return true;
  });
}

export async function findManufacturersFromDatabase(includeUnapproved = false) {
  return withDatabaseCatalogue(async () => {
    const rows = await prisma.manufacturer.findMany({ where: approvedWhere(includeUnapproved), orderBy: { name: "asc" } });
    return rows.map((row) => ({ ...row, specialties: parseList(row.specialties) }));
  });
}

export async function findManufacturerFromDatabase(id: string, includeUnapproved = false) {
  return withDatabaseCatalogue(async () => {
    const row = await prisma.manufacturer.findFirst({ where: { id, ...approvedWhere(includeUnapproved) } });
    return row ? { ...row, specialties: parseList(row.specialties) } : null;
  });
}

export async function createManufacturerInDatabase(body: any) {
  return withDatabaseCatalogue(async () => {
    const row = await prisma.manufacturer.create({
      data: {
        id: body.id,
        name: body.name,
        location: body.location,
        rating: Number(body.rating) || 4,
        contactEmail: body.contactEmail,
        verified: Boolean(body.verified),
        specialties: stringifyList(body.specialties),
        ...verificationData(body),
      },
    });
    return { ...row, specialties: parseList(row.specialties) };
  });
}

export async function updateManufacturerInDatabase(id: string, body: any) {
  return withDatabaseCatalogue(async () => {
    const row = await prisma.manufacturer.update({
      where: { id },
      data: {
        name: body.name,
        location: body.location,
        rating: body.rating === undefined ? undefined : Number(body.rating),
        contactEmail: body.contactEmail,
        verified: body.verified === undefined ? undefined : Boolean(body.verified),
        specialties: body.specialties ? stringifyList(body.specialties) : undefined,
        ...verificationData(body),
      },
    });
    return { ...row, specialties: parseList(row.specialties) };
  });
}

export async function deleteManufacturerFromDatabase(id: string) {
  return withDatabaseCatalogue(async () => {
    await prisma.manufacturer.delete({ where: { id } });
    return true;
  });
}

function outfitInclude() {
  return {
    celebrity: true,
    manufacturerLinks: { include: { manufacturer: true } },
  };
}

function mapOutfit(row: any) {
  return {
    ...row,
    celebrityName: row.celebrity?.name || row.celebrityId,
    manufacturerIds: row.manufacturerLinks?.map((link: any) => link.manufacturerId) || [],
  };
}

export async function findOutfitsFromDatabase(params: {
  celebrityId?: string;
  occasion?: string;
  category?: string;
  search?: string;
  year?: string;
  includeUnapproved?: boolean;
}) {
  return withDatabaseCatalogue(async () => {
    const rows = await prisma.outfit.findMany({
      where: {
        ...approvedWhere(params.includeUnapproved),
        ...(params.celebrityId ? { celebrityId: params.celebrityId } : {}),
        ...(params.occasion ? { occasion: { equals: params.occasion } } : {}),
        ...(params.year ? { year: params.year } : {}),
      },
      include: outfitInclude(),
      orderBy: { updatedAt: "desc" },
    });
    const search = params.search?.toLowerCase();
    return rows.map(mapOutfit).filter((row) => {
      if (params.category && !row.category.toLowerCase().includes(params.category.toLowerCase())) return false;
      if (!search) return true;
      return row.movieName.toLowerCase().includes(search) ||
        row.category.toLowerCase().includes(search) ||
        row.occasion.toLowerCase().includes(search) ||
        row.description.toLowerCase().includes(search) ||
        row.colorPalette.toLowerCase().includes(search) ||
        (row.characterName || "").toLowerCase().includes(search) ||
        row.celebrityName.toLowerCase().includes(search);
    });
  });
}

export async function findOutfitFromDatabase(id: string, includeUnapproved = false) {
  return withDatabaseCatalogue(async () => {
    const row = await prisma.outfit.findFirst({ where: { id, ...approvedWhere(includeUnapproved) }, include: outfitInclude() });
    return row ? mapOutfit(row) : null;
  });
}

export async function createOutfitInDatabase(body: any) {
  return withDatabaseCatalogue(async () => {
    const manufacturerIds = Array.isArray(body.manufacturerIds) ? body.manufacturerIds : [];
    const row = await prisma.outfit.create({
      data: {
        id: body.id,
        celebrityId: body.celebrityId,
        movieName: body.movieName,
        occasion: body.occasion,
        category: body.category,
        colorPalette: body.colorPalette || "",
        price: Number(body.price) || 0,
        imageUrl: body.imageUrl || "",
        description: body.description || "",
        year: body.year || null,
        characterName: body.characterName || null,
        ...verificationData(body),
        manufacturerLinks: { create: manufacturerIds.map((manufacturerId: string) => ({ manufacturerId })) },
      },
      include: outfitInclude(),
    });
    return mapOutfit(row);
  });
}

export async function updateOutfitInDatabase(id: string, body: any) {
  return withDatabaseCatalogue(async () => {
    const manufacturerIds = Array.isArray(body.manufacturerIds) ? body.manufacturerIds : null;
    if (manufacturerIds) {
      await prisma.outfitManufacturer.deleteMany({ where: { outfitId: id } });
    }
    const row = await prisma.outfit.update({
      where: { id },
      data: {
        celebrityId: body.celebrityId,
        movieName: body.movieName,
        occasion: body.occasion,
        category: body.category,
        colorPalette: body.colorPalette,
        price: body.price === undefined ? undefined : Number(body.price),
        imageUrl: body.imageUrl,
        description: body.description,
        year: body.year,
        characterName: body.characterName,
        ...verificationData(body),
        ...(manufacturerIds ? { manufacturerLinks: { create: manufacturerIds.map((manufacturerId: string) => ({ manufacturerId })) } } : {}),
      },
      include: outfitInclude(),
    });
    return mapOutfit(row);
  });
}

export async function deleteOutfitFromDatabase(id: string) {
  return withDatabaseCatalogue(async () => {
    await prisma.outfit.delete({ where: { id } });
    return true;
  });
}
