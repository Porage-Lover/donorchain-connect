// Simple FAQ responses for the voice assistant
const faqResponses = {
  "what is organ donation":
    "Organ donation is the process of giving an organ or a part of an organ to be transplanted into another person. Anyone can be an organ donor regardless of age, race, or medical history.",
  "how do i become a donor":
    "To become an organ donor, you can register through our app by providing your information and consent. You will receive a digital donor card that can be accessed in emergencies.",
  "what organs can be donated":
    "The organs that can be donated include the heart, kidneys, liver, lungs, pancreas, and intestines. Tissues that can be donated include corneas, skin, heart valves, bone, blood vessels, and connective tissue.",
  "who can be a donor":
    "Almost anyone can be an organ donor, regardless of age or medical history. The medical condition of the donor at the time of death will determine what organs and tissues can be donated.",
  "is there an age limit for donors":
    "There is no age limit for organ donation. The decision to use your organs is based on strict medical criteria, not age. Organs have been successfully transplanted from donors in their 70s and 80s.",
  "how does the matching system work":
    "Our matching system uses algorithms to match donors and recipients based on blood type compatibility, tissue matching, organ size, medical urgency, time on the waiting list, and geographical location.",
  "is organ donation safe":
    "Organ donation is a safe procedure performed by experienced medical professionals. Donors are treated with the utmost care and respect throughout the process.",
  "what is brain death":
    "Brain death occurs when a person has an irreversible, complete loss of brain function. Brain death is legally defined as death in all jurisdictions in the United States.",
  "can i specify which organs to donate":
    "Yes, you can specify which organs and tissues you wish to donate when you register as a donor in our app.",
  "how long do transplanted organs last":
    "The longevity of transplanted organs varies. Kidneys from living donors can last 15-20 years, while kidneys from deceased donors last 10-15 years on average. Hearts typically last 10-15 years, livers can last a lifetime, and lungs typically last 5-10 years.",
  help: "I can answer questions about organ donation, how to become a donor, the matching process, and more. Just ask me anything related to organ donation or emergency medical information.",
};

// Process voice query
exports.processQuery = (req, res) => {
  const { query } = req.body;

  if (!query) {
    return res.status(400).json({ error: "Query is required" });
  }

  // Convert query to lowercase for matching
  const normalizedQuery = query.toLowerCase();

  // Find matching response
  let response =
    "I'm sorry, I don't have information on that topic. Please ask about organ donation, becoming a donor, or emergency procedures.";

  for (const [key, value] of Object.entries(faqResponses)) {
    if (normalizedQuery.includes(key)) {
      response = value;
      break;
    }
  }

  res.json({ query, response });
};

// Get all FAQ topics
exports.getFaqTopics = (req, res) => {
  const topics = Object.keys(faqResponses).map((key) => ({
    topic: key,
    preview: faqResponses[key].substring(0, 50) + "...",
  }));

  res.json(topics);
};
