'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "in-customs-baggage",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IN",
    "jurisdiction": "India",
    "taxYear": 2026,
    "effectiveFrom": "2026-02-02",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "CBIC / Ministry of Finance — Baggage Rules, 2026 (Notif. 14/2026-Cus (N.T.), eff. 2026-02-02), Notif. 26/2016-Cus as amended by 04/2026-Cus (35% BCD), Notif. 11/2018-Cus Sl. 8G via 07/2025-Cus (0% SWS), Finance Act 2025 / 04/2025-Cus Sl. 35 (70% flat-panel TV), Notif. 45/2025-Cus & 15–16/2026-Cus, Notif. 10/2025-IGST (0% IGST), Master Circular 04/2026-Cus, Notif. 15/2026-Cus (N.T.) Regs. 3 & 5, Customs Act 1962 §154A",
    "officialUrl": "https://www.indiabudget.gov.in/doc/cen/cus1426.pdf",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Kolkata",
    "sources": [
      "indiabudget.gov.in — Notification No. 14/2026-Customs (N.T.) dated 2026-02-01 (Baggage Rules, 2026, eff. 2026-02-02): Rules 2–11, Annexure-I & II, Appendices I & II.",
      "indiabudget.gov.in & cbic.gov.in — Notification No. 26/2016-Customs amended by 04/2026-Customs (35% BCD, Para 2(vi) LCD/LED/Plasma TV exclusion), Notification No. 07/2025-Customs Sl. No. 8G (0% SWS on CTH 9803), Finance Act 2025 / 04/2025-Customs Sl. No. 35 (70% tariff on CTH 9803).",
      "kolkatacustoms.gov.in & indiabudget.gov.in — Master Circular No. 04/2026-Customs (para (iv) Jewellery, para (vii) Unaccompanied, para (viii) Crew, para (x) Land Borders, Annexure-B) and Notification No. 15/2026-Customs (N.T.) Regs. 3 & 5 (Red/Green Channel)."
    ],
    "exclusions": [
      "Excludes Transfer of Residence (Rule 7, Appendices I & II: ₹1.5L / ₹3L / ₹7.5L household concessions), firearms, >50 cartridges, excess tobacco (>100 cigarettes / >25 cigars / >125g tobacco), >2L alcohol, and gold/silver bars, coins, or bullion.",
      "Excludes commercial quantities (Circular 04/2026 para (v)), pets (Rule 9), currency declarations (Rule 8, FEMA), temporary import/export certificates (Rule 4, Forms CBD-III/IV), and diplomatic baggage."
    ],
    "assumptions": [
      "All monetary inputs are held in exact integer paise (1 INR = 100 paise) and excess jewellery is kept in exact unrounded BigInt rational form until the single final Customs Act §154A nearest-rupee half-up rounding (eliminating double-rounding drift).",
      "Excess jewellery value above the Rule 6 weight allowance (40g female / 20g other) is apportioned pro-rata by average value per gram (transparent estimator assumption; actual customs assessment uses officer valuation of specific excess pieces).",
      "Unaccompanied baggage input represents dutiable value after any separately eligible non-GFA exemptions (filed separately on Form CBD-II)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "in-cbic-baggage-2026",
      "from": "2026-02-02",
      "toExclusive": "2027-01-01",
      "paramsRef": "in2026"
    }
  ],
  "format": {
    "currency": "INR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "passengerCategory",
      "type": "enum",
      "options": [
        "resident_or_indian_origin",
        "foreigner_long_term",
        "foreign_tourist",
        "crew",
        "infant"
      ],
      "default": "resident_or_indian_origin",
      "privacy": "private",
      "required": true
    },
    {
      "id": "arrivalMode",
      "type": "enum",
      "options": [
        "air_or_sea",
        "land"
      ],
      "default": "air_or_sea",
      "privacy": "private",
      "required": true
    },
    {
      "id": "isAdult18Plus",
      "type": "enum",
      "options": [
        "1",
        "0"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "passengerGender",
      "type": "enum",
      "options": [
        "female",
        "other"
      ],
      "default": "other",
      "privacy": "private",
      "required": true
    },
    {
      "id": "stayedAbroadOver1Year",
      "type": "enum",
      "options": [
        "1",
        "0"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "jewelleryDutyRegime",
      "type": "enum",
      "options": [
        "standard_35pct_confirmed",
        "possible_concessional_review"
      ],
      "default": "possible_concessional_review",
      "privacy": "private",
      "required": true
    },
    {
      "id": "televisionType",
      "type": "enum",
      "options": [
        "none",
        "flat_panel_lcd_led_plasma",
        "other_eligible_35pct",
        "unconfirmed"
      ],
      "default": "none",
      "privacy": "private",
      "required": true
    },
    {
      "id": "generalGoodsInr",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "125000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "laptopValueInr",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "85000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "jewelleryGrams",
      "type": "decimal",
      "scale": 3,
      "min": "0",
      "max": "10000000",
      "default": "0.000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "jewelleryValueInr",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "televisionValueInr",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "unaccompaniedInr",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "returningResident",
      "kind": "official",
      "values": {
        "passengerCategory": "resident_or_indian_origin",
        "arrivalMode": "air_or_sea",
        "isAdult18Plus": "1",
        "passengerGender": "other",
        "stayedAbroadOver1Year": "0",
        "jewelleryDutyRegime": "standard_35pct_confirmed",
        "televisionType": "none",
        "generalGoodsInr": "125000.00",
        "laptopValueInr": "85000.00",
        "jewelleryGrams": "0.000",
        "jewelleryValueInr": "0.00",
        "televisionValueInr": "0.00",
        "unaccompaniedInr": "0.00"
      }
    },
    {
      "id": "femaleGoldDutyFree",
      "kind": "official",
      "values": {
        "passengerCategory": "resident_or_indian_origin",
        "arrivalMode": "air_or_sea",
        "isAdult18Plus": "1",
        "passengerGender": "female",
        "stayedAbroadOver1Year": "1",
        "jewelleryDutyRegime": "standard_35pct_confirmed",
        "televisionType": "none",
        "generalGoodsInr": "75000.00",
        "laptopValueInr": "120000.00",
        "jewelleryGrams": "40.000",
        "jewelleryValueInr": "400000.00",
        "televisionValueInr": "0.00",
        "unaccompaniedInr": "0.00"
      }
    },
    {
      "id": "flatPanelTv70",
      "kind": "official",
      "values": {
        "passengerCategory": "resident_or_indian_origin",
        "arrivalMode": "air_or_sea",
        "isAdult18Plus": "1",
        "passengerGender": "other",
        "stayedAbroadOver1Year": "0",
        "jewelleryDutyRegime": "standard_35pct_confirmed",
        "televisionType": "flat_panel_lcd_led_plasma",
        "generalGoodsInr": "50000.00",
        "laptopValueInr": "0.00",
        "jewelleryGrams": "0.000",
        "jewelleryValueInr": "0.00",
        "televisionValueInr": "60000.00",
        "unaccompaniedInr": "10000.00"
      }
    },
    {
      "id": "foreignTourist",
      "kind": "official",
      "values": {
        "passengerCategory": "foreign_tourist",
        "arrivalMode": "air_or_sea",
        "isAdult18Plus": "1",
        "passengerGender": "other",
        "stayedAbroadOver1Year": "0",
        "jewelleryDutyRegime": "standard_35pct_confirmed",
        "televisionType": "none",
        "generalGoodsInr": "45000.00",
        "laptopValueInr": "90000.00",
        "jewelleryGrams": "0.000",
        "jewelleryValueInr": "0.00",
        "televisionValueInr": "0.00",
        "unaccompaniedInr": "0.00"
      }
    }
  ],
  "params": {
    "in2026": {
      "gfaByCategoryAirSea": {
        "resident_or_indian_origin": {
          "gfaPaise": "7500000"
        },
        "foreigner_long_term": {
          "gfaPaise": "7500000"
        },
        "foreign_tourist": {
          "gfaPaise": "2500000"
        },
        "crew": {
          "gfaPaise": "250000"
        },
        "infant": {
          "gfaPaise": "0"
        }
      },
      "jewelleryAllowanceByGender": {
        "female": {
          "allowanceMg": "40000"
        },
        "other": {
          "allowanceMg": "20000"
        }
      },
      "tvRateByType": {
        "none": {
          "ratePct": "0"
        },
        "flat_panel_lcd_led_plasma": {
          "ratePct": "70"
        },
        "other_eligible_35pct": {
          "ratePct": "35"
        },
        "unconfirmed": {
          "ratePct": "0"
        }
      },
      "generalBcdPct": "35",
      "paisePerRupeeX100": "10000"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "nullVal",
      "op": "const",
      "value": {
        "literal": null
      }
    },
    {
      "id": "isInfant",
      "op": "logic.eq",
      "args": [
        "$in.passengerCategory",
        {
          "literal": "infant"
        }
      ]
    },
    {
      "id": "isAdult",
      "op": "logic.eq",
      "args": [
        "$in.isAdult18Plus",
        {
          "literal": "1"
        }
      ]
    },
    {
      "id": "infantAdultConflict",
      "op": "logic.and",
      "args": [
        "$n.isInfant",
        "$n.isAdult"
      ]
    },
    {
      "id": "infantAdultOk",
      "op": "logic.not",
      "args": [
        "$n.infantAdultConflict"
      ]
    },
    {
      "id": "guardInfantNum",
      "op": "logic.if",
      "args": [
        "$n.infantAdultOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardInfant",
      "op": "round.clamp",
      "args": [
        "$n.guardInfantNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "isAdult18Plus"
    },
    {
      "id": "hasJewelGrams",
      "op": "logic.gt",
      "args": [
        "$in.jewelleryGrams",
        "$n.zero"
      ]
    },
    {
      "id": "hasJewelValue",
      "op": "logic.gt",
      "args": [
        "$in.jewelleryValueInr",
        "$n.zero"
      ]
    },
    {
      "id": "jewelPairOk",
      "op": "logic.eq",
      "args": [
        "$n.hasJewelGrams",
        "$n.hasJewelValue"
      ]
    },
    {
      "id": "guardJewelNum",
      "op": "logic.if",
      "args": [
        "$n.jewelPairOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardJewel",
      "op": "round.clamp",
      "args": [
        "$n.guardJewelNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "jewelleryGrams"
    },
    {
      "id": "isTvNone",
      "op": "logic.eq",
      "args": [
        "$in.televisionType",
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "isTvValZero",
      "op": "logic.eq",
      "args": [
        "$in.televisionValueInr",
        "$n.zero"
      ]
    },
    {
      "id": "tvPairOk",
      "op": "logic.eq",
      "args": [
        "$n.isTvNone",
        "$n.isTvValZero"
      ]
    },
    {
      "id": "guardTvNum",
      "op": "logic.if",
      "args": [
        "$n.tvPairOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardTv",
      "op": "round.clamp",
      "args": [
        "$n.guardTvNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "televisionValueInr"
    },
    {
      "id": "isAirOrSea",
      "op": "logic.eq",
      "args": [
        "$in.arrivalMode",
        {
          "literal": "air_or_sea"
        }
      ]
    },
    {
      "id": "isCrew",
      "op": "logic.eq",
      "args": [
        "$in.passengerCategory",
        {
          "literal": "crew"
        }
      ]
    },
    {
      "id": "isResidentOrIndian",
      "op": "logic.eq",
      "args": [
        "$in.passengerCategory",
        {
          "literal": "resident_or_indian_origin"
        }
      ]
    },
    {
      "id": "isStayedOver1Yr",
      "op": "logic.eq",
      "args": [
        "$in.stayedAbroadOver1Year",
        {
          "literal": "1"
        }
      ]
    },
    {
      "id": "gfaAirSeaLookup",
      "op": "lookup.exact",
      "args": [
        "$p.gfaByCategoryAirSea",
        "$in.passengerCategory"
      ],
      "field": "gfaPaise"
    },
    {
      "id": "guardsOkA",
      "op": "math.mul",
      "args": [
        "$n.guardInfant",
        "$n.guardJewel"
      ]
    },
    {
      "id": "guardsOk",
      "op": "math.mul",
      "args": [
        "$n.guardsOkA",
        "$n.guardTv"
      ]
    },
    {
      "id": "gfaPaiseRaw",
      "op": "logic.if",
      "args": [
        "$n.isAirOrSea",
        "$n.gfaAirSeaLookup",
        "$n.zero"
      ]
    },
    {
      "id": "gfaPaise",
      "op": "math.mul",
      "args": [
        "$n.gfaPaiseRaw",
        "$n.guardsOk"
      ]
    },
    {
      "id": "notCrew",
      "op": "logic.not",
      "args": [
        "$n.isCrew"
      ]
    },
    {
      "id": "notInfant",
      "op": "logic.not",
      "args": [
        "$n.isInfant"
      ]
    },
    {
      "id": "isLaptopExemptEligible",
      "op": "logic.and",
      "args": [
        "$n.isAirOrSea",
        "$n.isAdult",
        "$n.notCrew",
        "$n.notInfant"
      ]
    },
    {
      "id": "laptopExemptPaise",
      "op": "logic.if",
      "args": [
        "$n.isLaptopExemptEligible",
        "$in.laptopValueInr",
        "$n.zero"
      ]
    },
    {
      "id": "isLaptopExcludedFromGeneral",
      "op": "logic.or",
      "args": [
        "$n.isLaptopExemptEligible",
        "$n.isCrew"
      ]
    },
    {
      "id": "laptopToGeneralPaise",
      "op": "logic.if",
      "args": [
        "$n.isLaptopExcludedFromGeneral",
        "$n.zero",
        "$in.laptopValueInr"
      ]
    },
    {
      "id": "totalGeneralPoolPaise",
      "op": "math.add",
      "args": [
        "$in.generalGoodsInr",
        "$n.laptopToGeneralPaise"
      ]
    },
    {
      "id": "gfaUsedPaise",
      "op": "math.min",
      "args": [
        "$n.totalGeneralPoolPaise",
        "$n.gfaPaise"
      ]
    },
    {
      "id": "gfaRemainingPaise",
      "op": "math.sub",
      "args": [
        "$n.gfaPaise",
        "$n.gfaUsedPaise"
      ]
    },
    {
      "id": "rawGeneralExcess",
      "op": "math.sub",
      "args": [
        "$n.totalGeneralPoolPaise",
        "$n.gfaPaise"
      ]
    },
    {
      "id": "dutiableGeneralPaise",
      "op": "math.max",
      "args": [
        "$n.rawGeneralExcess",
        "$n.zero"
      ]
    },
    {
      "id": "isJewelleryAllowanceEligible",
      "op": "logic.and",
      "args": [
        "$n.isAirOrSea",
        "$n.isResidentOrIndian",
        "$n.isStayedOver1Yr"
      ]
    },
    {
      "id": "genderAllowanceMg",
      "op": "lookup.exact",
      "args": [
        "$p.jewelleryAllowanceByGender",
        "$in.passengerGender"
      ],
      "field": "allowanceMg"
    },
    {
      "id": "jewelleryAllowanceMg",
      "op": "logic.if",
      "args": [
        "$n.isJewelleryAllowanceEligible",
        "$n.genderAllowanceMg",
        "$n.zero"
      ]
    },
    {
      "id": "exemptJewelleryMg",
      "op": "math.min",
      "args": [
        "$in.jewelleryGrams",
        "$n.jewelleryAllowanceMg"
      ]
    },
    {
      "id": "rawExcessJewelMg",
      "op": "math.sub",
      "args": [
        "$in.jewelleryGrams",
        "$n.jewelleryAllowanceMg"
      ]
    },
    {
      "id": "excessJewelleryMg",
      "op": "math.max",
      "args": [
        "$n.rawExcessJewelMg",
        "$n.zero"
      ]
    },
    {
      "id": "hasExcessJewellery",
      "op": "logic.gt",
      "args": [
        "$n.excessJewelleryMg",
        "$n.zero"
      ]
    },
    {
      "id": "safeJewelDenMg",
      "op": "logic.if",
      "args": [
        "$n.hasJewelGrams",
        "$in.jewelleryGrams",
        "$n.one"
      ]
    },
    {
      "id": "jewelDisplayNum",
      "op": "math.mul",
      "args": [
        "$in.jewelleryValueInr",
        "$n.excessJewelleryMg"
      ]
    },
    {
      "id": "jewelDisplayRaw",
      "op": "math.divRound",
      "args": [
        "$n.jewelDisplayNum",
        "$n.safeJewelDenMg"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "dutiableJewelleryDisplayPaise",
      "op": "logic.if",
      "args": [
        "$n.hasExcessJewellery",
        "$n.jewelDisplayRaw",
        "$n.zero"
      ]
    },
    {
      "id": "dutiableTelevisionPaise",
      "op": "math.add",
      "args": [
        "$in.televisionValueInr",
        "$n.zero"
      ]
    },
    {
      "id": "dutiableUnaccompaniedPaise",
      "op": "math.add",
      "args": [
        "$in.unaccompaniedInr",
        "$n.zero"
      ]
    },
    {
      "id": "tvRatePctNumeric",
      "op": "lookup.exact",
      "args": [
        "$p.tvRateByType",
        "$in.televisionType"
      ],
      "field": "ratePct"
    },
    {
      "id": "hasDutiableGeneral",
      "op": "logic.gt",
      "args": [
        "$n.dutiableGeneralPaise",
        "$n.zero"
      ]
    },
    {
      "id": "hasTv",
      "op": "logic.gt",
      "args": [
        "$n.dutiableTelevisionPaise",
        "$n.zero"
      ]
    },
    {
      "id": "hasUnaccompanied",
      "op": "logic.gt",
      "args": [
        "$n.dutiableUnaccompaniedPaise",
        "$n.zero"
      ]
    },
    {
      "id": "hasLaptop",
      "op": "logic.gt",
      "args": [
        "$in.laptopValueInr",
        {
          "literal": "0"
        }
      ]
    },
    {
      "id": "crewHasAnyExcessOrRestricted",
      "op": "logic.or",
      "args": [
        "$n.hasDutiableGeneral",
        "$n.hasLaptop",
        "$n.hasJewelGrams",
        "$n.hasTv",
        "$n.hasUnaccompanied"
      ]
    },
    {
      "id": "isCrewRestricted",
      "op": "logic.and",
      "args": [
        "$n.isCrew",
        "$n.crewHasAnyExcessOrRestricted"
      ]
    },
    {
      "id": "isTvUnconfirmed",
      "op": "logic.eq",
      "args": [
        "$in.televisionType",
        {
          "literal": "unconfirmed"
        }
      ]
    },
    {
      "id": "isTvReview",
      "op": "logic.and",
      "args": [
        "$n.hasTv",
        "$n.isTvUnconfirmed"
      ]
    },
    {
      "id": "tvRatePct",
      "op": "logic.if",
      "args": [
        "$n.isTvReview",
        "$n.nullVal",
        "$n.tvRatePctNumeric"
      ]
    },
    {
      "id": "isPossibleConcessional",
      "op": "logic.eq",
      "args": [
        "$in.jewelleryDutyRegime",
        {
          "literal": "possible_concessional_review"
        }
      ]
    },
    {
      "id": "isJewelReview",
      "op": "logic.and",
      "args": [
        "$n.hasExcessJewellery",
        "$n.isPossibleConcessional"
      ]
    },
    {
      "id": "statusAfterJewel",
      "op": "logic.if",
      "args": [
        "$n.isJewelReview",
        {
          "literal": "SPECIAL_DUTY_REVIEW_REQUIRED"
        },
        {
          "literal": "CALCULATED"
        }
      ]
    },
    {
      "id": "statusAfterTv",
      "op": "logic.if",
      "args": [
        "$n.isTvReview",
        {
          "literal": "CUSTOMS_ASSESSMENT_REQUIRED"
        },
        "$n.statusAfterJewel"
      ]
    },
    {
      "id": "assessmentStatus",
      "op": "logic.if",
      "args": [
        "$n.isCrewRestricted",
        {
          "literal": "CREW_RESTRICTED_REVIEW"
        },
        "$n.statusAfterTv"
      ]
    },
    {
      "id": "dutyCalculable",
      "op": "logic.eq",
      "args": [
        "$n.assessmentStatus",
        {
          "literal": "CALCULATED"
        }
      ]
    },
    {
      "id": "genDutyNum",
      "op": "math.mul",
      "args": [
        "$n.dutiableGeneralPaise",
        "$p.generalBcdPct"
      ]
    },
    {
      "id": "unaccDutyNum",
      "op": "math.mul",
      "args": [
        "$n.dutiableUnaccompaniedPaise",
        "$p.generalBcdPct"
      ]
    },
    {
      "id": "tvDutyNum",
      "op": "math.mul",
      "args": [
        "$n.dutiableTelevisionPaise",
        "$n.tvRatePctNumeric"
      ]
    },
    {
      "id": "nonJewelNumA",
      "op": "math.add",
      "args": [
        "$n.genDutyNum",
        "$n.unaccDutyNum"
      ]
    },
    {
      "id": "nonJewelNum",
      "op": "math.add",
      "args": [
        "$n.nonJewelNumA",
        "$n.tvDutyNum"
      ]
    },
    {
      "id": "nonJewelScaled",
      "op": "math.mul",
      "args": [
        "$n.nonJewelNum",
        "$n.safeJewelDenMg"
      ]
    },
    {
      "id": "jewelDutyNumA",
      "op": "math.mul",
      "args": [
        "$in.jewelleryValueInr",
        "$n.excessJewelleryMg"
      ]
    },
    {
      "id": "jewelDutyNum",
      "op": "math.mul",
      "args": [
        "$n.jewelDutyNumA",
        "$p.generalBcdPct"
      ]
    },
    {
      "id": "combinedNumWithJewel",
      "op": "math.add",
      "args": [
        "$n.nonJewelScaled",
        "$n.jewelDutyNum"
      ]
    },
    {
      "id": "combinedDenWithJewel",
      "op": "math.mul",
      "args": [
        "$n.safeJewelDenMg",
        "$p.paisePerRupeeX100"
      ]
    },
    {
      "id": "totalNum",
      "op": "logic.if",
      "args": [
        "$n.hasExcessJewellery",
        "$n.combinedNumWithJewel",
        "$n.nonJewelNum"
      ]
    },
    {
      "id": "commonDen",
      "op": "logic.if",
      "args": [
        "$n.hasExcessJewellery",
        "$n.combinedDenWithJewel",
        "$p.paisePerRupeeX100"
      ]
    },
    {
      "id": "bcdComputedInr",
      "op": "math.divRound",
      "args": [
        "$n.totalNum",
        "$n.commonDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bcdInr",
      "op": "logic.if",
      "args": [
        "$n.dutyCalculable",
        "$n.bcdComputedInr",
        "$n.nullVal"
      ]
    },
    {
      "id": "swsInr",
      "op": "logic.if",
      "args": [
        "$n.dutyCalculable",
        "$n.zero",
        "$n.nullVal"
      ]
    },
    {
      "id": "igstInr",
      "op": "logic.if",
      "args": [
        "$n.dutyCalculable",
        "$n.zero",
        "$n.nullVal"
      ]
    },
    {
      "id": "totalDutyInr",
      "op": "logic.if",
      "args": [
        "$n.dutyCalculable",
        "$n.bcdComputedInr",
        "$n.nullVal"
      ]
    },
    {
      "id": "notCalculable",
      "op": "logic.not",
      "args": [
        "$n.dutyCalculable"
      ]
    },
    {
      "id": "hasDeclarationTrigger",
      "op": "logic.or",
      "args": [
        "$n.notCalculable",
        "$n.hasDutiableGeneral",
        "$n.hasExcessJewellery",
        "$n.hasTv",
        "$n.hasUnaccompanied"
      ]
    },
    {
      "id": "channel",
      "op": "logic.if",
      "args": [
        "$n.hasDeclarationTrigger",
        {
          "literal": "RED_CHANNEL"
        },
        {
          "literal": "GREEN_CHANNEL"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "gfaPaise",
      "ref": "$n.gfaPaise",
      "type": "money",
      "primary": false
    },
    {
      "id": "isLaptopExemptEligible",
      "ref": "$n.isLaptopExemptEligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "laptopExemptPaise",
      "ref": "$n.laptopExemptPaise",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalGeneralPoolPaise",
      "ref": "$n.totalGeneralPoolPaise",
      "type": "money",
      "primary": false
    },
    {
      "id": "gfaUsedPaise",
      "ref": "$n.gfaUsedPaise",
      "type": "money",
      "primary": false
    },
    {
      "id": "gfaRemainingPaise",
      "ref": "$n.gfaRemainingPaise",
      "type": "money",
      "primary": false
    },
    {
      "id": "dutiableGeneralPaise",
      "ref": "$n.dutiableGeneralPaise",
      "type": "money",
      "primary": false
    },
    {
      "id": "isJewelleryAllowanceEligible",
      "ref": "$n.isJewelleryAllowanceEligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "jewelleryAllowanceMg",
      "ref": "$n.jewelleryAllowanceMg",
      "type": "integer",
      "primary": false
    },
    {
      "id": "exemptJewelleryMg",
      "ref": "$n.exemptJewelleryMg",
      "type": "integer",
      "primary": false
    },
    {
      "id": "excessJewelleryMg",
      "ref": "$n.excessJewelleryMg",
      "type": "integer",
      "primary": false
    },
    {
      "id": "dutiableJewelleryDisplayPaise",
      "ref": "$n.dutiableJewelleryDisplayPaise",
      "type": "money",
      "primary": false
    },
    {
      "id": "dutiableTelevisionPaise",
      "ref": "$n.dutiableTelevisionPaise",
      "type": "money",
      "primary": false
    },
    {
      "id": "tvRatePct",
      "ref": "$n.tvRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "dutiableUnaccompaniedPaise",
      "ref": "$n.dutiableUnaccompaniedPaise",
      "type": "money",
      "primary": false
    },
    {
      "id": "assessmentStatus",
      "ref": "$n.assessmentStatus",
      "type": "text",
      "primary": false
    },
    {
      "id": "dutyCalculable",
      "ref": "$n.dutyCalculable",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "bcdInr",
      "ref": "$n.bcdInr",
      "type": "integer",
      "primary": false
    },
    {
      "id": "swsInr",
      "ref": "$n.swsInr",
      "type": "integer",
      "primary": false
    },
    {
      "id": "igstInr",
      "ref": "$n.igstInr",
      "type": "integer",
      "primary": false
    },
    {
      "id": "totalDutyInr",
      "ref": "$n.totalDutyInr",
      "type": "integer",
      "primary": true
    },
    {
      "id": "channel",
      "ref": "$n.channel",
      "type": "text",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
