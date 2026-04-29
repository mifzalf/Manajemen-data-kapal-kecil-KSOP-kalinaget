require("dotenv").config()
require("../models/associations")
const { db } = require("../config/database")
const Criteria = require("../models/criteria.model")
const SubCriteria = require("../models/sub-criteria.model")

const DECISION_MODEL_ID = 2
const EQUAL_WEIGHT = 1 / 14

const criteriaData = [
  {
    code: "C1",
    name: "Luas Bangunan Tempat Tinggal",
    subcriteria: [
      { label: "500 m² <", value: 1 },
      { label: "201 – 500 m²", value: 3 },
      { label: "51 – 200 m²", value: 4 },
      { label: "0 – 50 m²", value: 5 },
    ]
  },
  {
    code: "C2",
    name: "Jenis Lantai Tempat Tinggal",
    subcriteria: [
      { label: "Keramik", value: 1 },
      { label: "Kayu/papan kualitas tinggi", value: 2 },
      { label: "Kayu/papan kualitas rendah", value: 3 },
      { label: "Bambu", value: 4 },
      { label: "Tanah", value: 5 },
    ]
  },
  {
    code: "C3",
    name: "Jenis Dinding Tempat Tinggal",
    subcriteria: [
      { label: "Tembok", value: 1 },
      { label: "Plesteran anyaman bambu/kawat", value: 2 },
      { label: "Anyaman bambu", value: 3 },
      { label: "Batang kayu", value: 4 },
      { label: "Bambu", value: 5 },
    ]
  },
  {
    code: "C4",
    name: "Penggunaan Fasilitas Buang Air Besar",
    subcriteria: [
      { label: "Sendiri", value: 1 },
      { label: "Bersama", value: 3 },
      { label: "Umum", value: 4 },
      { label: "Tidak ada", value: 5 },
    ]
  },
  {
    code: "C5",
    name: "Sumber Penerangan",
    subcriteria: [
      { label: "Listrik PLN", value: 1 },
      { label: "Listrik non-PLN", value: 3 },
      { label: "Bukan listrik", value: 5 },
    ]
  },
  {
    code: "C6",
    name: "Sumber Air Minum",
    subcriteria: [
      { label: "Air kemasan", value: 1 },
      { label: "Ledeng", value: 2 },
      { label: "Sumur bor/pompa", value: 3 },
      { label: "Sumur", value: 4 },
      { label: "Air sungai/danau/waduk", value: 5 },
    ]
  },
  {
    code: "C7",
    name: "Bahan Bakar Memasak",
    subcriteria: [
      { label: "Listrik", value: 1 },
      { label: "Gas", value: 2 },
      { label: "Minyak tanah", value: 3 },
      { label: "Arang", value: 4 },
      { label: "Kayu bakar", value: 5 },
    ]
  },
  {
    code: "C8",
    name: "Konsumsi Protein (Daging/Susu/Ayam) dalam Minggu",
    subcriteria: [
      { label: "Dua kali atau lebih", value: 1 },
      { label: "Satu kali", value: 3 },
      { label: "Tidak pernah", value: 5 },
    ]
  },
  {
    code: "C9",
    name: "Membeli Set Pakaian Baru per Tahun",
    subcriteria: [
      { label: "Dua set atau lebih", value: 1 },
      { label: "Satu set", value: 3 },
      { label: "Tidak pernah", value: 5 },
    ]
  },
  {
    code: "C10",
    name: "Makan dalam Sehari",
    subcriteria: [
      { label: "Tiga kali atau lebih", value: 1 },
      { label: "Dua kali", value: 3 },
      { label: "Satu kali", value: 5 },
    ]
  },
  {
    code: "C11",
    name: "Kemampuan Membayar Biaya Pengobatan",
    subcriteria: [
      { label: "Sanggup", value: 1 },
      { label: "Tidak sanggup", value: 5 },
    ]
  },
  {
    code: "C12",
    name: "Penghasilan Keluarga",
    subcriteria: [
      { label: "801.000 <", value: 1 },
      { label: "601.000 – 800.000", value: 2 },
      { label: "401.000 – 600.000", value: 3 },
      { label: "301.000 – 400.000", value: 4 },
      { label: "0 – 300.000", value: 5 },
    ]
  },
  {
    code: "C13",
    name: "Pendidikan Tertinggi Kepala Rumah Tangga",
    subcriteria: [
      { label: "SMA/Sederajat", value: 1 },
      { label: "SMP/Sederajat", value: 2 },
      { label: "SD/Sederajat", value: 3 },
      { label: "Tidak tamat SD", value: 4 },
      { label: "Tidak sekolah", value: 5 },
    ]
  },
  {
    code: "C14",
    name: "Kepemilikan Aset/Bantuan Berharga",
    subcriteria: [
      { label: "1.000.000 <", value: 1 },
      { label: "1.001.000 – 500.000", value: 3 },
      { label: "501.000 – 300.000", value: 4 },
      { label: "0 – 301.000", value: 5 },
    ]
  },
]

async function seed() {
  try {
    await db.authenticate()
    console.log("Database connected.")

    for (const item of criteriaData) {
      const criteria = await Criteria.create({
        decision_model_id: DECISION_MODEL_ID,
        code: item.code,
        name: item.name,
        type: "benefit",
        weight: EQUAL_WEIGHT,
        status_active: true,
        created_at: new Date(),
      })
      console.log(`  Criteria ${item.code}: ${item.name} (id=${criteria.id})`)

      for (const sub of item.subcriteria) {
        await SubCriteria.create({
          criteria_id: criteria.id,
          label: sub.label,
          value: sub.value,
        })
      }
      console.log(`    -> ${item.subcriteria.length} subcriteria inserted`)
    }

    console.log("\nAll criteria and subcriteria inserted successfully.")
  } catch (err) {
    console.error("Seed failed:", err.message)
  } finally {
    await db.close()
  }
}

seed()
