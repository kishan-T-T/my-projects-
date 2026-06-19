export const vehicles = [
  {
    id: 1,
    name: "KIA CARENS",
    type: "muv",
    brand: "KIA",
    model: "Carens",
    seats: "6+1",
    acType: "AC",
    perKm: 17,
    extraHour: 400,
    pricing: {
      "2_hours_20km": 1200,
      "4_hours_40km": 2200,
      "6_hours_60km": 3200,
      "8_hours_80km": 3700,
      "10_hours_100km": 4200,
      "12_hours_150km": 5000,
      "full_day_150km": 5000
    },
    minimumCharge: 1200,
    features: ["AC", "Music System", "USB Charging", "Premium Seating"],
    luggage: 3,
    image: "/images/kia-carens.jpg",
    notes: "Toll and Parking Extra. Outstation Per KM 17RS. Toll and Permit Extra. 2-way only."
  },
  {
    id: 2,
    name: "Premium Sedan",
    type: "sedan",
    brand: "Swift Dzire/Etios",
    model: "Sedan",
    seats: "4+1",
    acType: "AC",
    perKm: 13,
    extraKm: 14,
    extraHour: 300,
    minimumCharge: 1000,
    features: ["AC", "Music System", "USB Charging"],
    luggage: 2,
    image: "/images/car.jpeg",
    notes: "Parking, Driver Bata, and Toll Extra."
  }
];

export const vehicleTypes = [
  { id: "muv", name: "MUV", icon: "🚐" },
  { id: "sedan", name: "Sedan", icon: "🚗" }
];