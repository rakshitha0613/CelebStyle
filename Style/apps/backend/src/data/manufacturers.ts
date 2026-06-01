export type ManufacturerRecord = {
  id: string;
  name: string;
  location: string;
  rating: number;
  contactEmail: string;
  verified: boolean;
  specialties: string[];
};

export const manufacturerRecords: ManufacturerRecord[] = [
  {
    id: "mfr-ritu-kumar",
    name: "Ritu Kumar Atelier",
    location: "Delhi, India",
    rating: 4.9,
    contactEmail: "orders@ritukumar.com",
    verified: true,
    specialties: ["Saree", "Lehenga", "Anarkali"]
  },
  {
    id: "mfr-manish-malhotra",
    name: "Manish Malhotra Studio",
    location: "Mumbai, India",
    rating: 4.8,
    contactEmail: "studio@manishmalhotra.in",
    verified: true,
    specialties: ["Gown", "Lehenga", "Sherwani"]
  },
  {
    id: "mfr-sabyasachi",
    name: "Sabyasachi Mukherjee",
    location: "Kolkata, India",
    rating: 5.0,
    contactEmail: "couture@sabyasachi.com",
    verified: true,
    specialties: ["Saree", "Bridal", "Kurta"]
  },
  {
    id: "mfr-tarun-tahiliani",
    name: "Tarun Tahiliani Couture",
    location: "Delhi, India",
    rating: 4.7,
    contactEmail: "info@taruntahiliani.com",
    verified: true,
    specialties: ["Gown", "Suit", "Bandhgala"]
  },
  {
    id: "mfr-rohit-bal",
    name: "Rohit Bal Designs",
    location: "Delhi, India",
    rating: 4.6,
    contactEmail: "design@rohitbal.com",
    verified: true,
    specialties: ["Sherwani", "Kurta Set", "Nehru Jacket Set"]
  },
  {
    id: "mfr-south-silk",
    name: "South Silk House",
    location: "Chennai, India",
    rating: 4.5,
    contactEmail: "contact@southsilkhouse.com",
    verified: true,
    specialties: ["Shirt + Veshti", "Saree", "Kurta"]
  }
];
