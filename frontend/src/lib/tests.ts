export type CutoffRow = { range: string; meaning: string };

export type TestPage = {
  slug: string;
  name: string;
  otherNames: string[];
  panel: string;
  summary: string;
  whatItMeasures: string;
  readingIt: string;
  cutoffs?: { caption: string; rows: CutoffRow[] };
  highMayMean: string[];
  lowMayMean: string[];
  affects: string[];
  askYourDoctor: string[];
  sources: { title: string; org: string; url: string }[];
  reviewedBy: string | null;
  lastReviewed: string | null;
};

export const tests: TestPage[] = [
  {
    slug: "hba1c",
    name: "HbA1c (haemoglobin A1c)",
    otherNames: ["A1C", "glycated haemoglobin", "glycosylated haemoglobin", "glycohaemoglobin"],
    panel: "Diabetes",
    summary:
      "HbA1c shows your average blood sugar over the past two to three months, as the percentage of haemoglobin that has sugar attached. Below 5.7% is in the normal range, 5.7% to 6.4% is the prediabetes range, and 6.5% or higher is in the diabetes range.",
    whatItMeasures:
      "Sugar in the blood attaches to haemoglobin, the oxygen-carrying protein in red blood cells. Red cells live for roughly three months, so the share of haemoglobin carrying sugar reflects your average blood sugar over that time rather than on the morning of the test. You do not need to fast for it.",
    readingIt:
      "Most labs print the same three bands for screening. If you already have diabetes, your report may also show treatment-target bands, and your doctor may set a personal goal; for many people it is below 7%.",
    cutoffs: {
      caption: "Screening categories used by most labs (MedlinePlus)",
      rows: [
        { range: "Below 5.7%", meaning: "Normal range" },
        { range: "5.7% to 6.4%", meaning: "Prediabetes range" },
        { range: "6.5% or higher", meaning: "Diabetes range" },
      ],
    },
    highMayMean: [
      "Blood sugar has been above normal over recent months.",
      "In someone with diabetes, that the current plan may need review.",
    ],
    lowMayMean: ["Low results are uncommon and are usually interpreted together with other tests."],
    affects: [
      "Anaemia, kidney disease and some blood disorders such as thalassaemia can make HbA1c inaccurate.",
      "Certain medicines can also give a falsely high or low result.",
    ],
    askYourDoctor: [
      "Does this result need a repeat test or a fasting glucose test to confirm it?",
      "What HbA1c goal is right for me?",
      "Could anaemia or another condition be affecting this number?",
    ],
    sources: [
      { title: "Hemoglobin A1C (HbA1c) Test", org: "MedlinePlus, U.S. National Library of Medicine", url: "https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/" },
      { title: "A1C test", org: "MedlinePlus Medical Encyclopedia", url: "https://medlineplus.gov/ency/article/003640.htm" },
      { title: "A1C Test for Diabetes and Prediabetes", org: "CDC", url: "https://www.cdc.gov/diabetes/diabetes-testing/prediabetes-a1c-test.html" },
    ],
    reviewedBy: null,
    lastReviewed: null,
  },
  {
    slug: "vitamin-d",
    name: "Vitamin D (25-hydroxy vitamin D)",
    otherNames: ["25(OH)D", "25-OH vitamin D", "calcidiol"],
    panel: "Vitamins",
    summary:
      'The vitamin D test measures 25-hydroxy vitamin D, the best single marker of how much vitamin D your body is getting from sun, food and supplements. Labs use different cut-offs, so the "deficient" and "insufficient" bands on your report may not match another lab\'s.',
    whatItMeasures:
      "25-hydroxy vitamin D is the form that circulates in blood, with a half-life of about 15 days. It reflects recent intake and sun exposure; it does not show how much vitamin D is stored in body tissues.",
    readingIt:
      "There is no single agreed set of cut-offs. Some labs label under 10 ng/mL as deficient and 10 to 30 ng/mL as insufficient; the U.S. National Institutes of Health uses the bands below. Results are reported either in ng/mL or nmol/L: multiply ng/mL by 2.5 to get nmol/L.",
    cutoffs: {
      caption: "Bands used by the NIH Office of Dietary Supplements",
      rows: [
        { range: "Below 12 ng/mL (30 nmol/L)", meaning: "Associated with deficiency" },
        { range: "12 to 20 ng/mL (30 to 50 nmol/L)", meaning: "Generally considered inadequate for bone and overall health" },
        { range: "20 ng/mL (50 nmol/L) or higher", meaning: "Generally considered adequate" },
        { range: "Above 50 ng/mL (125 nmol/L)", meaning: "Possible adverse effects, especially above 60 ng/mL" },
      ],
    },
    highMayMean: ["Usually high supplement intake. Very high levels can be harmful, so mention any supplements you take."],
    lowMayMean: [
      "Low sun exposure or low intake from food and supplements.",
      "Conditions that affect how vitamin D is absorbed or processed.",
    ],
    affects: ["Different test methods and labs can give somewhat different results for the same blood sample."],
    askYourDoctor: [
      "Do I need a supplement, and at what dose?",
      "When should I re-test?",
      "Which cut-off is your lab using, and does it matter for me?",
    ],
    sources: [
      { title: "Vitamin D: Fact Sheet for Health Professionals", org: "NIH Office of Dietary Supplements", url: "https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/" },
    ],
    reviewedBy: null,
    lastReviewed: null,
  },
  {
    slug: "alt-sgpt",
    name: "ALT (SGPT)",
    otherNames: ["alanine transaminase", "alanine aminotransferase", "SGPT", "GPT"],
    panel: "Liver function",
    summary:
      "ALT, also called SGPT, is an enzyme found mainly in the liver; a higher-than-usual level can mean liver cells are being irritated or damaged. Normal limits differ between labs, so compare your result with the range printed on your own report.",
    whatItMeasures:
      "ALT is an enzyme, a protein that speeds up chemical reactions, found mostly in the liver. Normally only a little reaches the blood. When liver cells are damaged, they release more ALT into the bloodstream, so the level rises.",
    readingIt:
      "ALT is read together with other liver tests on the same report, such as AST, ALP and bilirubin. One mildly raised result is common and often rechecked rather than acted on straight away.",
    highMayMean: [
      "Liver damage, for example from hepatitis, infection, cirrhosis or other liver disease.",
      "An effect of some medicines, including certain cholesterol and pain medicines, or of toxins.",
      "Reduced blood flow to the liver.",
    ],
    lowMayMean: ["Low ALT is uncommon; it can be linked to vitamin B6 deficiency or chronic kidney disease."],
    affects: [
      "Age, sex and body weight.",
      "Some medicines and dietary supplements.",
      "Hard exercise shortly before the test, and the menstrual cycle.",
    ],
    askYourDoctor: [
      "Should I repeat this test, and when?",
      "Could any of my medicines or supplements explain this?",
      "Do I need other liver tests or a scan?",
    ],
    sources: [
      { title: "Alanine Transaminase (ALT) Blood Test", org: "MedlinePlus, U.S. National Library of Medicine", url: "https://medlineplus.gov/lab-tests/alt-blood-test/" },
    ],
    reviewedBy: null,
    lastReviewed: null,
  },
  {
    slug: "tsh",
    name: "TSH (thyroid stimulating hormone)",
    otherNames: ["thyrotropin", "thyroid stimulating hormone"],
    panel: "Thyroid",
    summary:
      "TSH is the hormone your pituitary gland makes to tell the thyroid how hard to work, so a TSH level that is too high or too low can be a sign of a thyroid problem. A high TSH usually points to an underactive thyroid, and a low TSH to an overactive one.",
    whatItMeasures:
      "When thyroid hormone levels fall, the pituitary releases more TSH to push the thyroid to work harder; when they rise, it makes little or none. TSH therefore moves in the opposite direction to thyroid activity. It shows that something is off, not what is causing it.",
    readingIt:
      "MedlinePlus gives a typical range of about 0.5 to 5 µIU/mL, but experts do not fully agree on the upper limit and labs set their own. TSH also varies through the day; morning samples are preferred. It is often read with T3 and T4 from the same report.",
    highMayMean: ["An underactive thyroid (hypothyroidism).", "A thyroid medicine dose that may need adjusting."],
    lowMayMean: [
      "An overactive thyroid (hyperthyroidism).",
      "An effect of some medicines, such as steroids, dopamine or opioid painkillers.",
    ],
    affects: [
      "Biotin (vitamin B7) supplements can interfere with thyroid tests; tell your doctor if you take them.",
      "Time of day the sample was taken.",
    ],
    askYourDoctor: [
      "Do I need T3, T4 or thyroid antibody tests as well?",
      "Should this be repeated in the morning?",
      "Could my medicines or supplements be affecting it?",
    ],
    sources: [
      { title: "TSH (Thyroid-Stimulating Hormone) Test", org: "MedlinePlus, U.S. National Library of Medicine", url: "https://medlineplus.gov/lab-tests/tsh-thyroid-stimulating-hormone-test/" },
      { title: "TSH test", org: "MedlinePlus Medical Encyclopedia", url: "https://medlineplus.gov/ency/article/003684.htm" },
    ],
    reviewedBy: null,
    lastReviewed: null,
  },
];

export const getTest = (slug: string) => tests.find((t) => t.slug === slug);
