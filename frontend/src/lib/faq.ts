export type FaqItem = { q: string; a: string };

export const homeFaq: FaqItem[] = [
  {
    q: "Is BloodLens free?",
    a: "Yes. BloodLens is free to use and does not ask you to create an account. Upload a PDF, read the explanations, and close the tab when you are done.",
  },
  {
    q: "What does a routine blood test report show?",
    a: "A routine report usually combines several panels: a complete blood count (red cells, white cells and platelets), a metabolic panel (sugar, kidney and liver markers, electrolytes), a lipid profile, and often thyroid, vitamin and iron tests. Each line gives your value, its unit and the reference range the lab uses.",
  },
  {
    q: "Why do reference ranges differ between labs?",
    a: "Each lab sets ranges for its own machines, test methods and the population it serves, so the same test can have slightly different 'normal' limits at two labs. That is why BloodLens compares your value with the range printed on your own report rather than a generic number from the internet.",
  },
  {
    q: "Does a result outside the range mean something is wrong?",
    a: "Not necessarily. Reference ranges are usually set so that about 1 in 20 healthy people fall outside them on any single test, and results shift with food, exercise, medicines, hydration and time of day. A flagged value is a reason to talk to your doctor, who can read it alongside your symptoms and history.",
  },
  {
    q: "Is BloodLens a diagnosis?",
    a: "No. BloodLens explains what each test measures and where your value sits against your lab's range. It does not diagnose conditions or recommend treatment. Always discuss your results with a qualified doctor.",
  },
  {
    q: "Which reports work best?",
    a: "Text-based PDFs downloaded from a lab or hospital portal work best (including Thyrocare, Dr Lal PathLabs, Metropolis, Sterling Accuris, SRL, Apollo, Quest and Labcorp), up to 25 MB. Photos of paper reports and scanned pages may not be read correctly.",
  },
  {
    q: "What happens to my report after I upload it?",
    a: "Your report is processed in memory during your session so you can review results and ask questions about them. No account is created, and uploaded reports are not used to train AI models.",
  },
];
