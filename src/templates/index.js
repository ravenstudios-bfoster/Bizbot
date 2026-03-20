const templates = {
  'listing-residential': {
    id: 'listing-residential',
    name: 'Residential Property Listing',
    category: 'listings',
    prompt: `Create a compelling residential property listing with the following details:
Address: [ADDRESS]
Price: [PRICE]
Bedrooms: [BEDS] | Bathrooms: [BATHS]
Square Feet: [SQFT]
Key Features: [FEATURES]

Write a professional MLS-style description followed by a social media caption.`
  },
  'listing-commercial': {
    id: 'listing-commercial',
    name: 'Commercial Property Listing',
    category: 'listings',
    prompt: `Create a commercial property listing:
Address: [ADDRESS]
Price/Lease Rate: [PRICE]
Square Feet: [SQFT]
Zoning: [ZONING]
Property Type: [TYPE]

Include NOI details and investment highlights.`
  },
  'email-new-lead': {
    id: 'email-new-lead',
    name: 'New Lead Introduction Email',
    category: 'emails',
    prompt: `Write a warm, professional introduction email to a new real estate lead.
Lead Name: [NAME]
How they found us: [SOURCE]
Their interest: [INTEREST]
My name: [AGENT_NAME]
My brokerage: [BROKERAGE]`
  },
  'email-followup': {
    id: 'email-followup',
    name: 'Follow-up After Showing',
    category: 'emails',
    prompt: `Write a follow-up email after a property showing.
Client Name: [NAME]
Property shown: [PROPERTY]
Key reactions/feedback: [FEEDBACK]
Next steps to suggest: [NEXT_STEPS]`
  },
  'email-offer': {
    id: 'email-offer',
    name: 'Offer Submission Email',
    category: 'emails',
    prompt: `Draft an email to the listing agent submitting an offer.
Listing Agent: [LISTING_AGENT]
Property: [PROPERTY]
Offer Price: [PRICE]
Key Terms: [TERMS]
Buyer Agent: [BUYER_AGENT]`
  },
  'social-new-listing': {
    id: 'social-new-listing',
    name: 'New Listing Social Post',
    category: 'social',
    prompt: `Create social media posts (Instagram, Facebook, LinkedIn) for a new listing:
Property: [PROPERTY]
Price: [PRICE]
Highlights: [HIGHLIGHTS]
Include relevant hashtags.`
  },
  'social-just-sold': {
    id: 'social-just-sold',
    name: 'Just Sold Social Post',
    category: 'social',
    prompt: `Create a "Just Sold" social media post:
Property: [PROPERTY]
Sale Price: [PRICE]
Days on market: [DOM]
Include a celebratory but professional tone.`
  },
  'social-market-update': {
    id: 'social-market-update',
    name: 'Market Update Post',
    category: 'social',
    prompt: `Create a market update social media post for:
Area: [AREA]
Key stats: [STATS]
Trend: [TREND]
Make it informative and position the agent as a local expert.`
  },
  'openhouse-checklist': {
    id: 'openhouse-checklist',
    name: 'Open House Checklist',
    category: 'planning',
    prompt: `Create a comprehensive open house checklist for:
Property: [PROPERTY]
Date/Time: [DATE]
Include: pre-event prep, day-of tasks, marketing materials, follow-up plan.`
  },
  'followup-drip': {
    id: 'followup-drip',
    name: '5-Email Follow-up Sequence',
    category: 'sequences',
    prompt: `Create a 5-email drip sequence for nurturing a real estate lead:
Lead Type: [TYPE] (buyer/seller/investor)
Timeline: [TIMELINE]
Area of interest: [AREA]
Space emails 3-5 days apart. Include subject lines.`
  },
  'market-analysis': {
    id: 'market-analysis',
    name: 'CMA Summary Template',
    category: 'analysis',
    prompt: `Help me structure a Comparative Market Analysis summary for:
Subject Property: [PROPERTY]
Comparable 1: [COMP1]
Comparable 2: [COMP2]
Comparable 3: [COMP3]
Include adjusted values and recommended listing price range.`
  },
  'buyer-guide': {
    id: 'buyer-guide',
    name: 'First-Time Buyer Guide',
    category: 'guides',
    prompt: `Create a first-time home buyer guide covering:
Market: [MARKET]
Budget Range: [BUDGET]
Include: timeline, financing basics, what to expect, tips.`
  }
};

module.exports = {
  list() {
    return Object.values(templates).map(t => ({
      id: t.id,
      name: t.name,
      category: t.category
    }));
  },
  get(id) {
    return templates[id] || null;
  }
};
