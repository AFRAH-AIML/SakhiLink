// ============================================================
// SakhiLink — Database Seed
// Realistic village clusters, artisans, and products
// ============================================================

import { PrismaClient, CraftType, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";

dotenv.config({ path: "../../.env" });

const prisma = new PrismaClient();

async function main() {
  console.log("🌿 Seeding SakhiLink database...\n");

  // ----------------------------------------------------------
  // VILLAGE CLUSTERS
  // ----------------------------------------------------------
  const clusters = await Promise.all([
    prisma.villageCluster.upsert({
      where: { id: "cluster-001" },
      update: {},
      create: {
        id: "cluster-001",
        name: "Nandgaon Embroidery Collective",
        district: "Wardha",
        state: "Maharashtra",
        pincode: "442001",
        latitude: 20.7479,
        longitude: 78.6016,
        description:
          "A 60-year-old embroidery tradition practiced by 140 women artisans in the Wardha district. Known for intricate Warli-inspired thread work.",
        imageUrl: "/images/clusters/nandgaon.jpg",
        primaryCraft: CraftType.EMBROIDERY,
        secondaryCraft: CraftType.TEXTILE,
        totalArtisans: 140,
        activeArtisans: 112,
        avgMonthlyOrders: 45,
        trustScore: 4.8,
      },
    }),
    prisma.villageCluster.upsert({
      where: { id: "cluster-002" },
      update: {},
      create: {
        id: "cluster-002",
        name: "Karigari Weaving Circle",
        district: "Bhagalpur",
        state: "Bihar",
        pincode: "813102",
        latitude: 25.2445,
        longitude: 86.9842,
        description:
          "Tussar silk weavers of Bhagalpur — the 'Silk City' of India. 200+ women carry forward 400 years of weaving heritage.",
        imageUrl: "/images/clusters/karigari.jpg",
        primaryCraft: CraftType.WEAVING,
        secondaryCraft: CraftType.TEXTILE,
        totalArtisans: 200,
        activeArtisans: 165,
        avgMonthlyOrders: 62,
        trustScore: 4.9,
      },
    }),
    prisma.villageCluster.upsert({
      where: { id: "cluster-003" },
      update: {},
      create: {
        id: "cluster-003",
        name: "Mitti Kala Pottery Guild",
        district: "Khurja",
        state: "Uttar Pradesh",
        pincode: "203131",
        latitude: 28.2542,
        longitude: 77.8550,
        description:
          "Blue pottery artisans from Khurja — known for their distinctive azure glazes and geometric patterns passed down through generations.",
        imageUrl: "/images/clusters/mitti-kala.jpg",
        primaryCraft: CraftType.POTTERY,
        totalArtisans: 85,
        activeArtisans: 70,
        avgMonthlyOrders: 30,
        trustScore: 4.7,
      },
    }),
    prisma.villageCluster.upsert({
      where: { id: "cluster-004" },
      update: {},
      create: {
        id: "cluster-004",
        name: "Rangoli Block Print Village",
        district: "Bagru",
        state: "Rajasthan",
        pincode: "303007",
        latitude: 26.7922,
        longitude: 75.5488,
        description:
          "Traditional Bagru block printing — natural dyes from plants and minerals, carved teakwood blocks, 300-year-old craft passed mother to daughter.",
        imageUrl: "/images/clusters/rangoli.jpg",
        primaryCraft: CraftType.BLOCK_PRINTING,
        secondaryCraft: CraftType.TEXTILE,
        totalArtisans: 120,
        activeArtisans: 95,
        avgMonthlyOrders: 55,
        trustScore: 4.6,
      },
    }),
    prisma.villageCluster.upsert({
      where: { id: "cluster-005" },
      update: {},
      create: {
        id: "cluster-005",
        name: "Dhokra Metal Art Circle",
        district: "Bastar",
        state: "Chhattisgarh",
        pincode: "494001",
        latitude: 19.1225,
        longitude: 81.9516,
        description:
          "Dhokra brass casting — the oldest lost-wax metal casting tradition in India. Tribal women artisans creating forest-inspired figurines.",
        imageUrl: "/images/clusters/dhokra.jpg",
        primaryCraft: CraftType.JEWELRY,
        totalArtisans: 60,
        activeArtisans: 48,
        avgMonthlyOrders: 20,
        trustScore: 4.9,
      },
    }),
  ]);

  console.log(`✅ Created ${clusters.length} village clusters`);

  // ----------------------------------------------------------
  // USERS & ARTISANS
  // ----------------------------------------------------------
  const hashedPassword = await bcrypt.hash("Artisan@123", 12);
  const adminPassword = await bcrypt.hash("Admin@SakhiLink2024", 12);

  // NGO Admin
  await prisma.user.upsert({
    where: { email: "admin@pansfoundation.org" },
    update: {},
    create: {
      id: "user-admin-001",
      email: "admin@pansfoundation.org",
      name: "Meena Kumari",
      passwordHash: adminPassword,
      role: Role.NGO_ADMIN,
      isVerified: true,
      preferredLanguage: "hi",
    },
  });

  // Village Leaders
  const leaderUsers = [
    {
      id: "user-leader-001",
      name: "Savitri Devi",
      phone: "+919876543201",
      clusterId: "cluster-001",
    },
    {
      id: "user-leader-002",
      name: "Kamla Singh",
      phone: "+919876543202",
      clusterId: "cluster-002",
    },
    {
      id: "user-leader-003",
      name: "Radha Bai",
      phone: "+919876543203",
      clusterId: "cluster-003",
    },
  ];

  for (const l of leaderUsers) {
    const user = await prisma.user.upsert({
      where: { phone: l.phone },
      update: {},
      create: {
        id: l.id,
        phone: l.phone,
        name: l.name,
        passwordHash: hashedPassword,
        role: Role.LEADER,
        isVerified: true,
        preferredLanguage: "hi",
      },
    });
    await prisma.leader.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        clusterId: l.clusterId,
        phoneNumber: l.phone,
        totalOrdersManaged: Math.floor(Math.random() * 50) + 10,
        performanceScore: Math.random() * 1 + 4,
      },
    });
  }

  console.log("✅ Created village leaders");

  // Artisans
  const artisanData = [
    {
      id: "user-artisan-001",
      name: "Sunita Waghmare",
      phone: "+919800000001",
      clusterId: "cluster-001",
      craft: CraftType.EMBROIDERY,
      skill: 5,
      years: 15,
      bio: "Sunita has been embroidering since she was 12. Her Warli-inspired stitching is known across Wardha for its precision and storytelling.",
    },
    {
      id: "user-artisan-002",
      name: "Pramila Khatun",
      phone: "+919800000002",
      clusterId: "cluster-001",
      craft: CraftType.EMBROIDERY,
      skill: 4,
      years: 8,
      bio: "Pramila specializes in mirror-work embroidery, a tradition she learned from her mother-in-law in Nandgaon.",
    },
    {
      id: "user-artisan-003",
      name: "Gayatri Mandal",
      phone: "+919800000003",
      clusterId: "cluster-002",
      craft: CraftType.WEAVING,
      skill: 5,
      years: 20,
      bio: "Gayatri weaves Tussar silk with patterns she creates herself. Each saree takes 3-5 days and tells a different story of nature.",
    },
    {
      id: "user-artisan-004",
      name: "Lalita Devi",
      phone: "+919800000004",
      clusterId: "cluster-002",
      craft: CraftType.WEAVING,
      skill: 4,
      years: 12,
      bio: "Lalita is known for her 'peacock' motif weaves. She trains young women in the cluster every monsoon season.",
    },
    {
      id: "user-artisan-005",
      name: "Meera Prajapati",
      phone: "+919800000005",
      clusterId: "cluster-003",
      craft: CraftType.POTTERY,
      skill: 5,
      years: 25,
      bio: "Third-generation potter from Khurja. Meera's blue glazed vases have been exhibited in Delhi Crafts Museum.",
    },
    {
      id: "user-artisan-006",
      name: "Champa Devi",
      phone: "+919800000006",
      clusterId: "cluster-004",
      craft: CraftType.BLOCK_PRINTING,
      skill: 5,
      years: 18,
      bio: "Champa uses only natural indigo and pomegranate dyes. Her block-printed dupattas are collector's items.",
    },
    {
      id: "user-artisan-007",
      name: "Sukhi Bai",
      phone: "+919800000007",
      clusterId: "cluster-005",
      craft: CraftType.JEWELRY,
      skill: 4,
      years: 10,
      bio: "Sukhi creates Dhokra brass figures of forest animals — her elephant pieces are best sellers at national craft fairs.",
    },
  ];

  for (const a of artisanData) {
    const user = await prisma.user.upsert({
      where: { phone: a.phone },
      update: {},
      create: {
        id: a.id,
        phone: a.phone,
        name: a.name,
        passwordHash: hashedPassword,
        role: Role.ARTISAN,
        isVerified: true,
        preferredLanguage: "hi",
      },
    });
    await prisma.artisan.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        clusterId: a.clusterId,
        primaryCraft: a.craft,
        skillLevel: a.skill,
        yearsExperience: a.years,
        bio: a.bio,
        qualityRating: Math.random() * 0.5 + 4.5,
        deliveryRating: Math.random() * 0.5 + 4.3,
        completionRate: Math.random() * 10 + 90,
        totalOrdersCompleted: Math.floor(Math.random() * 100) + 30,
        hasSmartphone: Math.random() > 0.5,
        preferredContact: Math.random() > 0.5 ? "sms" : "voice",
      },
    });
  }

  console.log("✅ Created artisan profiles");

  // Customer
  await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      id: "user-customer-001",
      email: "customer@example.com",
      name: "Priya Sharma",
      passwordHash: await bcrypt.hash("Customer@123", 12),
      role: Role.CUSTOMER,
      isVerified: true,
      preferredLanguage: "en",
    },
  });

  // ----------------------------------------------------------
  // PRODUCTS
  // ----------------------------------------------------------
  const products = [
    {
      id: "prod-001",
      clusterId: "cluster-001",
      name: "Warli Forest Tote Bag",
      slug: "warli-forest-tote-bag",
      description:
        "Hand-embroidered cotton tote bag featuring Warli tribal art motifs — dancing figures, trees, and animals from the forest. Made by Nandgaon artisans.",
      story:
        "Each Warli figure tells a story of community. Sunita spent 3 evenings around the village lamp stitching these forest scenes, passed from her grandmother's memory.",
      craftType: CraftType.EMBROIDERY,
      category: "Bags & Accessories",
      price: 1499,
      comparePrice: 1899,
      estimatedHours: 8,
      materials: ["Cotton", "Silk thread", "Natural dye"],
      colors: ["Cream", "Terracotta", "Forest Green"],
      tags: ["warli", "embroidery", "tote", "handmade", "tribal"],
      isWomenLed: true,
      isHandmade: true,
      isFairTrade: true,
      stockQuantity: 24,
      isFeatured: true,
    },
    {
      id: "prod-002",
      clusterId: "cluster-001",
      name: "Mirror Work Cushion Cover Set",
      slug: "mirror-work-cushion-cover-set",
      description:
        "Set of 2 hand-embroidered cushion covers with traditional mirror-work (shisha) embroidery. Each mirror is hand-sewn with silk thread borders.",
      story:
        "Pramila learned shisha embroidery from her mother-in-law. Each tiny mirror is placed to catch light — 'like catching stars for your home,' she says.",
      craftType: CraftType.EMBROIDERY,
      category: "Home & Living",
      price: 2200,
      estimatedHours: 12,
      materials: ["Cotton canvas", "Mirrors", "Silk thread", "Cotton stuffing"],
      colors: ["Deep Maroon", "Gold", "Royal Blue"],
      tags: ["cushion", "mirror-work", "home-decor", "embroidery"],
      isWomenLed: true,
      isHandmade: true,
      isFairTrade: true,
      stockQuantity: 15,
      isFeatured: true,
    },
    {
      id: "prod-003",
      clusterId: "cluster-002",
      name: "Tussar Silk Saree — Peacock Motif",
      slug: "tussar-silk-saree-peacock",
      description:
        "Hand-woven Tussar silk saree with traditional peacock motif border. Natural wild silk with earthy gold tones. Authentic Bhagalpur weave.",
      story:
        "Lalita spent 4 days weaving this saree on her wooden pit loom. The peacock design is her signature — created over 12 years of weaving experience.",
      craftType: CraftType.WEAVING,
      category: "Clothing & Sarees",
      price: 8500,
      comparePrice: 11000,
      estimatedHours: 36,
      materials: ["Tussar silk", "Natural gold thread"],
      colors: ["Amber", "Forest Gold", "Ivory"],
      tags: ["saree", "tussar", "silk", "weaving", "bhagalpur"],
      isWomenLed: true,
      isHandmade: true,
      isFairTrade: true,
      stockQuantity: 8,
      isFeatured: true,
    },
    {
      id: "prod-004",
      clusterId: "cluster-003",
      name: "Blue Pottery Chai Set (6 Cups)",
      slug: "blue-pottery-chai-set",
      description:
        "Set of 6 hand-glazed blue pottery chai cups in traditional Khurja style. Non-toxic mineral glazes in cobalt blue and white geometric patterns.",
      story:
        "Meera's family has made blue pottery for three generations. These cups are shaped on a hand wheel, dried in shade, glazed with lapis mineral, and fired in a wood kiln.",
      craftType: CraftType.POTTERY,
      category: "Kitchen & Dining",
      price: 1800,
      estimatedHours: 18,
      materials: ["Quartz stone", "Multani mitti", "Cobalt oxide glaze"],
      colors: ["Cobalt Blue", "White"],
      tags: ["pottery", "chai", "cups", "blue-pottery", "khurja"],
      isWomenLed: true,
      isHandmade: true,
      isFairTrade: true,
      stockQuantity: 20,
      isFeatured: true,
    },
    {
      id: "prod-005",
      clusterId: "cluster-004",
      name: "Indigo Block Print Dupatta",
      slug: "indigo-block-print-dupatta",
      description:
        "Hand block-printed dupatta using natural indigo dye and traditional carved teakwood blocks. Bagru print on soft Mulmul cotton.",
      story:
        "Champa soaks her wooden blocks in mustard oil for 2 days before printing. The indigo is extracted from plants grown in her village. No chemicals, ever.",
      craftType: CraftType.BLOCK_PRINTING,
      category: "Clothing & Accessories",
      price: 1200,
      estimatedHours: 6,
      materials: ["Mulmul cotton", "Natural indigo", "Teakwood blocks"],
      colors: ["Indigo Blue", "Natural White"],
      tags: ["dupatta", "block-print", "indigo", "bagru", "natural-dye"],
      isWomenLed: true,
      isHandmade: true,
      isFairTrade: true,
      stockQuantity: 35,
    },
    {
      id: "prod-006",
      clusterId: "cluster-005",
      name: "Dhokra Forest Elephant Figurine",
      slug: "dhokra-forest-elephant-figurine",
      description:
        "Hand-cast Dhokra brass elephant using the 5000-year-old lost-wax technique. Each piece unique — adorned with tribal forest motifs.",
      story:
        "Sukhi creates the wax model by hand, wraps it in clay, fires it, pours molten brass, and breaks the clay away. No two pieces are identical.",
      craftType: CraftType.JEWELRY,
      category: "Art & Sculpture",
      price: 3500,
      estimatedHours: 24,
      materials: ["Brass", "Beeswax", "Clay"],
      colors: ["Antique Brass", "Earth Brown"],
      tags: ["dhokra", "brass", "elephant", "tribal", "sculpture"],
      isWomenLed: true,
      isHandmade: true,
      isFairTrade: true,
      stockQuantity: 12,
      isFeatured: true,
    },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        id: p.id,
        clusterId: p.clusterId,
        name: p.name,
        slug: p.slug,
        description: p.description,
        story: p.story,
        craftType: p.craftType,
        category: p.category,
        price: p.price,
        comparePrice: p.comparePrice ?? null,
        estimatedHours: p.estimatedHours,
        materials: p.materials,
        colors: p.colors,
        tags: p.tags,
        isWomenLed: p.isWomenLed,
        isHandmade: p.isHandmade,
        isFairTrade: p.isFairTrade,
        stockQuantity: p.stockQuantity,
        isActive: true,
        isFeatured: p.isFeatured ?? false,
      },
    });
  }

  console.log(`✅ Created ${products.length} products`);
  console.log("\n🎉 Seed complete! SakhiLink is ready.\n");
  console.log("🔑 Demo credentials:");
  console.log("  NGO Admin:  admin@pansfoundation.org / Admin@SakhiLink2024");
  console.log("  Customer:   customer@example.com / Customer@123");
  console.log("  Artisans:   phone: +919800000001 / Artisan@123");
  console.log("  Leader:     phone: +919876543201 / Artisan@123");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
