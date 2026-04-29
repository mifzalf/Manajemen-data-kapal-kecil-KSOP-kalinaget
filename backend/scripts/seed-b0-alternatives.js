require("dotenv").config()
require("../models/associations")
const { db } = require("../config/database")
const Alternative = require("../models/alternative.model")
const Evaluation = require("../models/evaluation.model")
const RuleEvaluation = require("../models/rule-evaluation.model")

const DECISION_MODEL_ID = 2

const subCriteriaByCriteria = {
  1: { max: 4, hi: 3, mid: 2, min: 1 },
  2: { max: 9, hi: 8, mid: 7, min: 5 },
  3: { max: 14, hi: 13, mid: 12, min: 10 },
  4: { max: 18, hi: 17, mid: 16, min: 15 },
  5: { max: 21, mid: 20, min: 19 },
  6: { max: 26, hi: 25, mid: 24, min: 22 },
  7: { max: 31, hi: 30, mid: 29, min: 27 },
  8: { max: 34, mid: 33, min: 32 },
  9: { max: 37, mid: 36, min: 35 },
  10: { max: 40, mid: 39, min: 38 },
  11: { max: 42, min: 41 },
  12: { max: 47, hi: 46, mid: 45, min: 43 },
  13: { max: 52, hi: 51, mid: 50, min: 48 },
  14: { max: 56, hi: 55, mid: 54, min: 53 },
}

const dummyNames = [
  "Suyanto Sudrajat",
  "Neneng Mulyani",
  "Tukimin Hartono",
  "Mbok Sri Rejeki",
  "Karyo Wiyono",
]

async function seed() {
  try {
    await db.authenticate()
    console.log("Database connected.\n")

    for (let i = 0; i < dummyNames.length; i++) {
      const alt = await Alternative.create({
        decision_model_id: DECISION_MODEL_ID,
        name: dummyNames[i],
        description: "B0 Tidak Memenuhi Syarat - memiliki anggota keluarga PNS/TNI/Polri",
        created_at: new Date(),
      })

      for (const [cid, opts] of Object.entries(subCriteriaByCriteria)) {
        const keys = Object.keys(opts)
        const key = keys[Math.min(i, keys.length - 1)]
        await Evaluation.create({
          alternative_id: alt.id,
          criteria_id: parseInt(cid),
          sub_criteria_id: opts[key],
        })
      }

      await RuleEvaluation.create({
        alternative_id: alt.id,
        rule_variable_id: 6,
        value_string: "true",
        created_at: new Date(),
      })

      for (let v = 1; v <= 5; v++) {
        await RuleEvaluation.create({
          alternative_id: alt.id,
          rule_variable_id: v,
          value_string: "false",
          created_at: new Date(),
        })
      }

      console.log(`  [${i + 1}] ${dummyNames[i]} (B0 Tidak Memenuhi Syarat, V6=true)`)
    }

    console.log(`\n5 B0 alternatives created.`)
  } catch (err) {
    console.error("Seed failed:", err.message)
  } finally {
    await db.close()
  }
}

seed()
