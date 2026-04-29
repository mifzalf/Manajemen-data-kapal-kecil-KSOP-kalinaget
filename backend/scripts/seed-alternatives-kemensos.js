require("dotenv").config()
require("../models/associations")
const { db } = require("../config/database")
const Alternative = require("../models/alternative.model")
const Evaluation = require("../models/evaluation.model")
const RuleEvaluation = require("../models/rule-evaluation.model")
const ResultGradeRange = require("../models/result-grade-range.model")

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

function makeEval(tier, offset = 0) {
  const evals = {}
  for (const [cid, opts] of Object.entries(subCriteriaByCriteria)) {
    const cycle = (offset % Object.keys(opts).length)
    const keys = Object.keys(opts)
    let key
    if (keys.length === 4) {
      key = tier === "high" ? (cycle >= 2 ? "hi" : "max") :
            tier === "mid" ? (cycle >= 2 ? "mid" : "hi") :
            tier === "low" ? (cycle >= 2 ? "min" : "mid") :
            (cycle >= 2 ? "min" : "min")
    } else if (keys.length === 3) {
      key = tier === "high" ? (cycle === 2 ? "mid" : "max") :
            tier === "mid" ? (cycle === 1 ? "max" : "mid") :
            tier === "low" ? (cycle === 1 ? "min" : "mid") :
            (cycle === 1 ? "min" : "min")
    } else {
      key = tier === "high" ? (cycle === 1 ? "min" : "max") :
            tier === "mid" ? (cycle === 0 ? "max" : "min") :
            tier === "low" ? (cycle === 0 ? "max" : "min") :
            "min"
    }
    evals[cid] = opts[key] || opts.min
  }
  return evals
}

const pkhRuleEvalVariants = [
  ["V1"], ["V2"], ["V3"], ["V4"], ["V5"],
  ["V1", "V2"], ["V2", "V3"], ["V3", "V4"], ["V4", "V5"], ["V1", "V5"],
  ["V1", "V2", "V3"], ["V1", "V3", "V5"], ["V2", "V4"], ["V3", "V5"], ["V1", "V4"],
]

function makeRuleEval(category, variantIdx) {
  const base = { V1: "false", V2: "false", V3: "false", V4: "false", V5: "false", V6: "false" }
  if (category === "PKH") {
    const trues = pkhRuleEvalVariants[variantIdx % pkhRuleEvalVariants.length]
    trues.forEach(v => { base[v] = "true" })
  }
  return base
}

const indonesianNames = {
  highB1: ["Budi Santoso", "Sri Wahyuni", "Agus Prasetyo", "Dewi Anggraeni", "Hendra Gunawan"],
  midB1: ["Rina Marlina", "Eko Saputra", "Fitri Handayani", "Anton Wijaya"],
  lowB1: ["Yuli Astuti", "Dedi Kurniawan", "Tuti Hermawati"],
  neB1: ["Slamet Riyadi", "Poniyem", "Jumadi"],
  highB2: ["Sumarni", "Rudi Hartono", "Indah Permata", "Wawan Setiawan", "Lilis Suryani"],
  midB2: ["Bambang Sutrisno", "Ayu Lestari", "Hadi Sucipto", "Mega Kartika"],
  lowB2: ["Rohmat", "Sutinah", "Ujang Supriatna"],
  neB2: ["Paijo", "Waginem", "Karmin"],
}

async function seed() {
  try {
    await db.authenticate()
    console.log("Database connected.\n")

    const gradeRangeUpdates = [
      { id: 14, min_score: 0.60, max_score: 1.00 },
      { id: 15, min_score: 0.35, max_score: 0.59 },
      { id: 16, min_score: 0.15, max_score: 0.34 },
      { id: 17, min_score: 0.00, max_score: 0.14 },
      { id: 18, min_score: 0.60, max_score: 1.00 },
      { id: 19, min_score: 0.35, max_score: 0.59 },
      { id: 20, min_score: 0.15, max_score: 0.34 },
      { id: 21, min_score: 0.00, max_score: 0.14 },
    ]

    for (const { id, min_score, max_score } of gradeRangeUpdates) {
      await ResultGradeRange.update({ min_score, max_score }, { where: { id } })
    }
    console.log("Grade ranges updated (non-overlapping thresholds).\n")

    let altCount = 0

    for (const [groupKey, names] of Object.entries(indonesianNames)) {
      const [tier, category] = groupKey.startsWith("high") ? ["high", groupKey.includes("B1") ? "PKH" : "Sembako"] :
                              groupKey.startsWith("mid") ? ["mid", groupKey.includes("B1") ? "PKH" : "Sembako"] :
                              groupKey.startsWith("low") ? ["low", groupKey.includes("B1") ? "PKH" : "Sembako"] :
                              ["ne", groupKey.includes("B1") ? "PKH" : "Sembako"]

      for (let i = 0; i < names.length; i++) {
        const alt = await Alternative.create({
          decision_model_id: DECISION_MODEL_ID,
          name: names[i],
          description: `${category} - ${tier === "high" ? "Prioritas Tinggi" : tier === "mid" ? "Prioritas Sedang" : tier === "low" ? "Prioritas Rendah" : "Tidak Memenuhi Syarat"}`,
          created_at: new Date(),
        })

        const evals = makeEval(tier, i)
        for (const [cid, subId] of Object.entries(evals)) {
          await Evaluation.create({
            alternative_id: alt.id,
            criteria_id: parseInt(cid),
            sub_criteria_id: subId,
          })
        }

        const ruleVals = makeRuleEval(category, i)
        for (const [code, val] of Object.entries(ruleVals)) {
          const varId = { V1: 1, V2: 2, V3: 3, V4: 4, V5: 5, V6: 6 }[code]
          await RuleEvaluation.create({
            alternative_id: alt.id,
            rule_variable_id: varId,
            value_string: val,
            created_at: new Date(),
          })
        }

        altCount++
        console.log(`  [${altCount}] ${names[i]} (${category}, ${tier})`)
      }
    }

    console.log(`\nTotal ${altCount} alternatives created successfully.`)
    console.log("Grade distribution per category: High=5, Medium=4, Low=3, Not Eligible=3")

  } catch (err) {
    console.error("Seed failed:", err.message)
    console.error(err)
  } finally {
    await db.close()
  }
}

seed()
